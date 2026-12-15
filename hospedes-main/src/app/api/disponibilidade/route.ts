import { NextRequest, NextResponse } from "next/server";
import { getOccupiedRanges, getPriceRules } from "@/lib/accommodations";
import { addDaysUTC, getUnavailableDates, parseDateOnly } from "@/lib/availability";
import { specialPricesInRange } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const accommodationId = request.nextUrl.searchParams.get("accommodationId");
  const from = request.nextUrl.searchParams.get("from");
  const to = request.nextUrl.searchParams.get("to");

  if (!accommodationId || !from || !to || !DATE_RE.test(from) || !DATE_RE.test(to)) {
    return NextResponse.json({ error: "Parâmetros obrigatórios" }, { status: 400 });
  }

  try {
    const [accommodation, { blocks, reservations }, rules] = await Promise.all([
      prisma.accommodation.findUnique({
        where: { id: accommodationId },
        select: { pricePerNight: true },
      }),
      getOccupiedRanges(accommodationId),
      getPriceRules(accommodationId),
    ]);

    if (!accommodation) {
      return NextResponse.json({ error: "Acomodação não encontrada" }, { status: 404 });
    }

    const fromDate = parseDateOnly(from);
    const toDate = parseDateOnly(to);
    const unavailable = getUnavailableDates(blocks, reservations, fromDate, toDate);
    const basePrice = Number(accommodation.pricePerNight.toString());

    return NextResponse.json({
      unavailableDates: unavailable,
      basePrice,
      prices: specialPricesInRange(basePrice, rules, fromDate, addDaysUTC(toDate, 1)),
    });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
