"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar } from "lucide-react"
import { DesktopSidebar } from "@/components/desktop/desktop-sidebar"
import { useApi } from "@/contexts/app-context"
import { useAuthState } from "@/contexts/auth-context"
import { Barber, TimeSlot } from "@/lib/api"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"

export default function HorariosPage() {
  const [isMobile, setIsMobile] = useState(false)
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])

  const { api } = useApi()
  const { user } = useAuthState()

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => {
    async function fetchBarbers() {
      try {
        const allBarbers = await api.getBarbers()
        setBarbers(allBarbers)
        if (allBarbers.length > 0) {
          setSelectedBarber(allBarbers[0])
        }
      } catch (error) {
        console.error("Failed to fetch barbers", error)
      }
    }
    fetchBarbers()
  }, [api])

  useEffect(() => {
    async function fetchAvailability() {
      if (selectedBarber && selectedDate) {
        try {
          const dateString = selectedDate.toISOString().split("T")[0]
          const slots = await api.getBarberAvailability(selectedBarber.id, dateString)
          setAvailableSlots(slots)
        } catch (error) {
          console.error("Failed to fetch availability", error)
        }
      }
    }
    fetchAvailability()
  }, [api, selectedBarber, selectedDate])

  const handleDateChange = (date: Date | undefined) => {
    setSelectedDate(date)
  }

  const handleBarberChange = (barber: Barber) => {
    setSelectedBarber(barber)
  }

  // TODO: Add mobile view
  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-900 text-white w-full overflow-x-hidden">
        <p className="p-4">Mobile view for Horarios is not implemented yet.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DesktopSidebar userName={user?.name} />

      <div className="ml-64 min-h-screen bg-gray-900">
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-white">Horários Disponíveis</h1>
          <p className="text-gray-400 text-sm mt-1">Selecione um barbeiro e uma data para ver os horários</p>
        </div>

        <div className="p-6 flex gap-6">
          {/* Barber Selection */}
          <div className="w-1/3">
            <h2 className="text-lg font-semibold mb-4">Barbeiros</h2>
            <div className="space-y-2">
              {barbers.map((barber) => (
                <Button
                  key={barber.id}
                  variant={selectedBarber?.id === barber.id ? "secondary" : "ghost"}
                  className="w-full justify-start gap-3"
                  onClick={() => handleBarberChange(barber)}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={barber.avatar} alt={barber.name} />
                    <AvatarFallback>{barber.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span>{barber.name}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Calendar */}
          <div className="w-1/3">
            <h2 className="text-lg font-semibold mb-4">Selecione a Data</h2>
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-4">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateChange}
                  className="w-full text-white" // Set default text color for calendar
                  classNames={{
                    day: "text-white", // Ensure all day numbers are white
                    day_selected: "bg-blue-600 text-white hover:bg-blue-700",
                    day_today: "bg-gray-700 text-white border border-gray-600",
                    day_disabled: "text-gray-500 opacity-50 cursor-not-allowed",
                    // Adjust other calendar elements if needed for better contrast
                    months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                    month: "space-y-4",
                    caption: "flex justify-center pt-1 relative items-center",
                    caption_label: "text-white text-sm font-medium",
                    nav: "space-x-1 flex items-center",
                    nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-white",
                    nav_button_previous: "absolute left-1",
                    nav_button_next: "absolute right-1",
                    table: "w-full border-collapse space-y-1",
                    head_row: "flex",
                    head_cell: "text-gray-400 rounded-md w-9 font-normal text-[0.8rem]",
                    row: "flex w-full mt-2",
                    cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-gray-800 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                    day_hidden: "invisible",
                    day_range_middle: "aria-selected:bg-gray-800 aria-selected:text-white",
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Available Slots */}
          <div className="w-1/3">
            <h2 className="text-lg font-semibold mb-4">Horários Disponíveis</h2>
            {selectedBarber && selectedDate ? (
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => (
                  <Button
                    key={slot.time}
                    variant={slot.available ? "outline" : "ghost"} // Changed to ghost for disabled
                    disabled={!slot.available}
                    className={`${
                      slot.available
                        ? "bg-gray-700 border-gray-600 hover:bg-gray-600 text-white"
                        : "bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed" // Muted gray for unavailable
                    }`}
                  >
                    {slot.time}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Selecione um barbeiro e uma data.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
