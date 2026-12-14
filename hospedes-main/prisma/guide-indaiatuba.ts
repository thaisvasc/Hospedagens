// Conteúdo inicial do Guia do Hóspede de Indaiatuba (Villa 341).
// Depois de criado, edite em Admin > Cidades > Indaiatuba > Guia do hóspede.
export const INDAIATUBA_GUIDE = {
  welcomeTitle: "Um espaço pensado para o seu conforto",
  welcomeText:
    "Aqui você encontra as informações importantes sobre a Villa 341, seu funcionamento e recomendações da região.\n\nPreparamos este espaço com cuidado para que a sua estadia seja confortável e tranquila do início ao fim.",
  checkInText:
    "Envie os documentos de todos os hóspedes com antecedência para garantir a entrada no prédio. As senhas do porta-chave e da fechadura são disponibilizadas pelo aplicativo.",
  checkInTime: "16h – 22h",
  checkOutTime: "até as 13h",
  units: [
    { name: "Kitnet 1", guests: "3 hóspedes", details: "1 vaga para carro médio e 1 sofá-cama" },
    { name: "Kitnet 2", guests: "2 hóspedes", details: "Sem vaga de carro" },
    { name: "Kitnet 3", guests: "3 hóspedes", details: "Sem vaga de carro e 1 cama de solteiro" },
  ],
  rules: [
    {
      title: "Ar-condicionado",
      description:
        "Mantenha as janelas fechadas enquanto o ar-condicionado estiver em funcionamento. Além disso, lembre-se de desligá-lo ao sair.",
    },
    {
      title: "Chaves e fechadura",
      description:
        "Coloque as chaves no porta-chaves no check-out, ou entregue ao administrador.",
    },
    { title: "Luzes", description: "Evite manter as luzes acesas desnecessariamente." },
    {
      title: "Portas e janelas",
      description: "Certifique-se sempre de trancar portas e janelas antes de sair.",
    },
    {
      title: "Limpeza",
      description:
        "Mantenha o apartamento limpo. Ao sair, não deixe lixo, louças sujas ou restos de comida na geladeira. Limpezas adicionais poderão ser cobradas.",
    },
    {
      title: "Itens quebrados",
      description:
        "Caso algo quebre ou ocorra algum incidente, informe pelo aplicativo para evitarmos qualquer problema.",
    },
    { title: "Proibido fumar", description: "Proibido fumar no kitnet." },
  ],
  wifiText: "Conecte-se à rede com o sinal mais forte disponível no seu kitnet.",
  wifi: [
    { network: "Villa341 2.4G", password: "Paupreto341" },
    { network: "Villa341 Mesh", password: "Paupreto@341" },
  ],
  recommendationsText: "Alguns lugares nas proximidades da Villa 341.",
  recommendations: [
    {
      category: "Mercado de bairro",
      name: "Ponto Novo",
      description: "Ideal para pequenas compras do dia a dia.",
      link: "",
    },
    {
      category: "Supermercado",
      name: "Sumerbol",
      description: "Atende todas as necessidades da estadia.",
      link: "",
    },
    {
      category: "Hamburgueria",
      name: "The Cleaver Burger Bar",
      description: "Bom lugar para um lanche caprichado.",
      link: "",
    },
    {
      category: "Pizzaria italiana",
      name: "Bella Capri Pizzaria",
      description: "Também trabalha com delivery.",
      link: "",
    },
  ],
  reviewTitle: "Obrigado por nos escolher",
  reviewText:
    "Se puder deixar uma avaliação, isso nos ajuda a melhorar cada detalhe da experiência dos próximos hóspedes. Muito obrigado por dedicar um momento para fazer isso.",
  reviewUrl: "",
};
