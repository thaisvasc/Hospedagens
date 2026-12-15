import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reservationSchema } from "@/lib/validations";
import { checkAvailability, getPriceRules } from "@/lib/accommodations";
import { getSiteSettings, notifyNewReservation } from "@/lib/notifications";
import { formatDateOnly, parseDateOnly } from "@/lib/availability";
import { createUniqueReservationCode } from "@/lib/reservations";
import { groupNights, quoteStay } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import {
  buildWhatsAppLink,
  resolveWhatsAppPhone,
  whatsAppNewReservationMessage,
} from "@/lib/whatsapp";

/** 2026-12-24 → 24/12/2026 (sem depender do fuso do servidor) */
function brDate(date: Date): string {
  const [y, m, d] = formatDateOnly(date).split("-");
  return `${d}/${m}/${y}`;
}

const rateLimit = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 5;
  const timestamps = (rateLimit.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) return true;
  timestamps.push(now);
  rateLimit.set(ip, timestamps);
  return false;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Muitas tentativas. Tente novamente." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = reservationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
    }

    if (parsed.data.website) {
      return NextResponse.json({ error: "Requisição rejeitada" }, { status: 400 });
    }

    const accommodation = await prisma.accommodation.findUnique({
      where: { id: parsed.data.accommodationId, published: true },
      include: { city: true },
    });

    if (!accommodation) {
      return NextResponse.json({ error: "Acomodação não encontrada" }, { status: 404 });
    }

    if (parsed.data.guestCount > accommodation.maxGuests) {
      return NextResponse.json(
        { error: `Máximo de ${accommodation.maxGuests} hóspedes` },
        { status: 400 },
      );
    }

    const checkIn = parseDateOnly(parsed.data.checkIn);
    const checkOut = parseDateOnly(parsed.data.checkOut);

    if (checkOut <= checkIn) {
      return NextResponse.json({ error: "Check-out deve ser após check-in" }, { status: 400 });
    }

    const available = await checkAvailability(
      parsed.data.accommodationId,
      parsed.data.checkIn,
      parsed.data.checkOut,
    );

    if (!available) {
      return NextResponse.json({ error: "Período indisponível" }, { status: 409 });
    }

    const quote = quoteStay(
      Number(accommodation.pricePerNight.toString()),
      await getPriceRules(accommodation.id),
      parsed.data.checkIn,
      parsed.data.checkOut,
    );

    const code = await createUniqueReservationCode();

    const reservation = await prisma.reservation.create({
      data: {
        code,
        accommodationId: parsed.data.accommodationId,
        checkIn,
        checkOut,
        guestName: parsed.data.guestName,
        guestPhone: parsed.data.guestPhone,
        guestEmail: parsed.data.guestEmail,
        guestCount: parsed.data.guestCount,
        notes: parsed.data.notes,
        totalPrice: quote.total,
        status: "SOLICITADA",
      },
    });

    const total = formatCurrency(quote.total);
    const priceLines = groupNights(quote.nights).map(
      (g) => `${g.count} ${g.count === 1 ? "noite" : "noites"} × ${formatCurrency(g.price)}`,
    );

    // O e-mail para a administração não pode impedir a reserva de ser concluída.
    await notifyNewReservation({
      code: reservation.code,
      accommodationName: accommodation.name,
      guestName: reservation.guestName,
      guestEmail: reservation.guestEmail,
      guestPhone: reservation.guestPhone,
      checkIn: brDate(reservation.checkIn),
      checkOut: brDate(reservation.checkOut),
      guestCount: reservation.guestCount,
      total,
    }).catch((err) => console.error("[reservas] notificação falhou", err));

    const settings = await getSiteSettings();
    const message = whatsAppNewReservationMessage({
      code: reservation.code,
      accommodationName: accommodation.name,
      city: accommodation.city.name,
      checkIn: brDate(reservation.checkIn),
      checkOut: brDate(reservation.checkOut),
      nights: quote.nights.length,
      guestCount: reservation.guestCount,
      guestName: reservation.guestName,
      guestPhone: reservation.guestPhone,
      guestEmail: reservation.guestEmail,
      notes: reservation.notes,
      priceLines,
      total,
      statusUrl: `${request.nextUrl.origin}/reserva?codigo=${reservation.code}`,
    });

    return NextResponse.json(
      {
        id: reservation.id,
        code: reservation.code,
        nights: quote.nights.length,
        total: quote.total,
        whatsappUrl: buildWhatsAppLink(resolveWhatsAppPhone(settings.contactWhatsapp), message),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
