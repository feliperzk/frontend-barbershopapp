export interface Schedule {
  weekdays: { open: string; close: string };
  saturday: { open: string; close: string };
  isOpen: boolean;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discount: number;
  image: string;
  validUntil: string;
}
