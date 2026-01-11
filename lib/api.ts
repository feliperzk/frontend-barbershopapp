// API service para integração com back-end
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Barber {
  id: string
  name: string
  avatar?: string
  specialties: string[]
}

export interface Appointment {
  id: string
  barberId: string
  barber: Barber
  date: string
  time: string
  service: string
  status: "scheduled" | "completed" | "cancelled"
  price: number
}

export interface Service {
  id: string
  name: string
  description: string
  price: number
  duration: number
  image?: string
}

export interface Offer {
  id: string
  title: string
  description: string
  discount: number
  image?: string
  validUntil: string
}

export interface Schedule {
  weekdays: { open: string; close: string }
  saturday: { open: string; close: string }
  sunday?: { open: string; close: string }
  isOpen: boolean
}

export interface TimeSlot {
  time: string;
  available: boolean;
}


// Mock Data
const mockBarbers: Barber[] = [
  {
    id: "1",
    name: "Jardel",
    avatar: "/images/barbeiro1.jpg",
    specialties: ["Corte", "Barba", "Bigode"],
  },
  {
    id: "2",
    name: "Carlos",
    avatar: "/images/barbeiro2.jpg",
    specialties: ["Corte", "Barba", "Degradê"],
  },
  {
    id: "3",
    name: "Roberto",
    avatar: "/images/barbeiro3.jpg",
    specialties: ["Corte", "Degradê", "Sobrancelha"],
  },
  {
    id: "4",
    name: "Sara",
    avatar: "/images/barbeiro4.jpg",
    specialties: ["Corte", "Barba"],
  },
]

const mockServices: Service[] = [
  {
    id: "1",
    name: "Corte de Cabelo",
    description: "Corte moderno e estiloso",
    price: 25.0,
    duration: 30,
    image: "/images/barber-service-1.png",
  },
  {
    id: "2",
    name: "Barba",
    description: "Aparar e modelar barba",
    price: 15.0,
    duration: 20,
    image: "/images/barber-service-2.png",
  },
  {
    id: "3",
    name: "Corte + Barba",
    description: "Pacote completo",
    price: 35.0,
    duration: 45,
    image: "/images/barber-offer.png",
  },
  {
    id: "4",
    name: "Bigode",
    description: "Aparar e modelar bigode",
    price: 10.0,
    duration: 15,
    image: "/images/barber-service-3.png",
  },
  {
    id: "5",
    name: "Sobrancelha",
    description: "Design de sobrancelha masculina",
    price: 12.0,
    duration: 15,
    image: "/images/barber-service-4.png",
  },
  {
    id: "6",
    name: "Degradê",
    description: "Corte degradê profissional",
    price: 30.0,
    duration: 40,
    image: "/images/barber-service-5.png",
  },
]

const mockAppointments: Appointment[] = [
  {
    id: "1",
    barberId: "1",
    barber: mockBarbers[0],
    service: mockServices[2].name,
    date: "2024-05-24",
    time: "10:00",
    status: "scheduled",
    price: mockServices[2].price,
  },
  {
    id: "2",
    barberId: "1",
    barber: mockBarbers[0],
    service: mockServices[0].name,
    date: "2024-04-29",
    time: "10:00",
    status: "completed",
    price: mockServices[0].price,
  },
  {
    id: "3",
    barberId: "1",
    barber: mockBarbers[0],
    service: mockServices[1].name,
    date: "2024-04-14",
    time: "10:00",
    status: "completed",
    price: mockServices[1].price,
  },
]

const mockSchedule: Schedule = {
  weekdays: { open: "8h", close: "19h" },
  saturday: { open: "8h", close: "17h" },
  isOpen: true,
}

const mockOffers: Offer[] = [
  {
    id: "1",
    title: "Corte + Barba",
    description: "Pacote completo com desconto especial",
    discount: 20,
    image: "/images/barber-offer.png",
    validUntil: "2024-12-31",
  },
]


class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    // If API_BASE_URL is not set or empty, use mock data
    if (!API_BASE_URL || API_BASE_URL === "") {
      return this.getMockData(endpoint) as T
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        ...options,
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`)
      }

      return response.json()
    } catch (error) {
      console.error(`Failed to fetch from ${endpoint}. Using mock data as fallback.`, error)
      return this.getMockData(endpoint) as T
    }
  }

  private getMockData(endpoint: string): any {
    if (endpoint.includes("/users/") && endpoint.includes("/appointments")) {
      return Promise.resolve(mockAppointments)
    }
    if (endpoint.includes("/barbershops/") && endpoint.includes("/appointments")) {
      return Promise.resolve(mockAppointments)
    }
    if (endpoint.includes("/services")) {
      return Promise.resolve(mockServices)
    }
    if (endpoint.includes("/barbers")) {
      return Promise.resolve(mockBarbers)
    }
    if (endpoint.includes("/offers")) {
      return Promise.resolve(mockOffers)
    }
    if (endpoint.includes("/schedule")) {
      return Promise.resolve(mockSchedule)
    }
    if (endpoint.includes("/availability")) {
      const allSlots = [
        "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
        "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
        "18:00", "18:30",
      ]
      const params = new URLSearchParams(endpoint.split("?")[1])
      const barberId = endpoint.split("/")[2]
      const date = params.get("date")
      const bookedSlots = mockAppointments
        .filter((apt) => apt.barberId === barberId && apt.date === date && apt.status === "scheduled")
        .map((apt) => apt.time)
      const timeSlots: TimeSlot[] = allSlots.map((time) => ({
        time,
        available: !bookedSlots.includes(time),
      }))
      return Promise.resolve(timeSlots)
    }
    return Promise.resolve([])
  }

  // User endpoints
  async getUser(userId: string): Promise<User> {
    return this.request<User>(`/users/${userId}`)
  }

  // Appointments endpoints
  async getUserAppointments(userId: string): Promise<Appointment[]> {
    return this.request<Appointment[]>(`/users/${userId}/appointments`)
  }

  async getBarbershopAppointments(barbershopId: string): Promise<Appointment[]> {
    return this.request<Appointment[]>(`/barbershops/${barbershopId}/appointments`)
  }

  async createAppointment(appointment: Omit<Appointment, "id">): Promise<Appointment> {
    // In a real scenario, this would post to the API. For mock, simulate success.
    console.log("Mock: Creating appointment", appointment)
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(), // Simple mock ID
      barber: mockBarbers.find(b => b.id === appointment.barberId) || mockBarbers[0],
    }
    mockAppointments.push(newAppointment) // Add to mock for subsequent fetches
    return Promise.resolve(newAppointment)
  }

  async cancelAppointment(appointmentId: string): Promise<void> {
    // In a real scenario, this would delete from the API. For mock, simulate success.
    console.log("Mock: Cancelling appointment", appointmentId)
    const index = mockAppointments.findIndex(apt => apt.id === appointmentId)
    if (index > -1) {
      mockAppointments[index].status = "cancelled"
    }
    return Promise.resolve()
  }

  // Services endpoints
  async getServices(): Promise<Service[]> {
    return this.request<Service[]>("/services")
  }

  // Barbers endpoints
  async getBarbers(): Promise<Barber[]> {
    return this.request<Barber[]>("/barbers")
  }

  async getBarberAvailability(barberId: string, date: string): Promise<TimeSlot[]> {
    return this.request<TimeSlot[]>(`/barbers/${barberId}/availability?date=${date}`)
  }

  // Offers endpoints
  async getOffers(): Promise<Offer[]> {
    return this.request<Offer[]>("/offers")
  }

  // Schedule endpoints
  async getSchedule(): Promise<Schedule> {
    return this.request<Schedule>("/schedule")
  }
}

export const apiService = new ApiService()
