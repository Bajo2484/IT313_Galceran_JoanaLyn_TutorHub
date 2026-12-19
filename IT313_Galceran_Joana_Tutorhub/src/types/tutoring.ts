
export interface TutoringSession {
  id: number;
  subject: string;
  tutor: string;
  category: string;
  description: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
}
