import { HomeScreen } from "@/components/home-screen";
import { Schedule, Offer } from "@/types/home";

export default function Page() {
  // Mock schedule data
  const schedule: Schedule = {
    weekdays: { open: "8h", close: "19h" },
    saturday: { open: "8h", close: "17h" },
    isOpen: true,
  };

  // Mock offers data
  const offers: Offer[] = [
    {
      id: "1",
      title: "Corte + Barba",
      description: "Pacote completo com desconto especial",
      discount: 20,
      image: "/images/barber-offer.png",
      validUntil: "2024-12-31",
    },
  ];

  return <HomeScreen schedule={schedule} offers={offers} />;
}
