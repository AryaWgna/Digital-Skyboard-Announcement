export interface Airline {
    id: number;
    code: string;
    name: string;
    logo_url: string | null;
    country: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Flight {
    id: number;
    flight_number: string;
    airline_id: number;
    airline: Airline;
    destination_city: string;
    destination_code: string;
    scheduled_time: string;
    estimated_time: string | null;
    gate: string | null;
    terminal: string | null;
    status: FlightStatus;
    remarks: string | null;
    is_international: boolean;
    created_at: string;
    updated_at: string;
}

export type FlightStatus =
    | 'on_time'
    | 'delayed'
    | 'boarding'
    | 'gate_closed'
    | 'departed'
    | 'cancelled';

export const STATUS_LABELS: Record<FlightStatus, string> = {
    on_time: 'On Time',
    delayed: 'Delayed',
    boarding: 'Boarding',
    gate_closed: 'Gate Closed',
    departed: 'Departed',
    cancelled: 'Cancelled',
};

export const STATUS_LABELS_ID: Record<FlightStatus, string> = {
    on_time: 'Tepat Waktu',
    delayed: 'Tertunda',
    boarding: 'Boarding',
    gate_closed: 'Gate Ditutup',
    departed: 'Berangkat',
    cancelled: 'Dibatalkan',
};

export interface FlightStats {
    total: number;
    total_today: number;
    on_time: number;
    delayed: number;
    boarding: number;
    departed: number;
    cancelled: number;
}

export interface AirportInfo {
    airport_name: string;
    airport_code: string;
    airport_city: string;
    running_text: string;
}

export interface Pagination {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number | null;
    to: number | null;
}
