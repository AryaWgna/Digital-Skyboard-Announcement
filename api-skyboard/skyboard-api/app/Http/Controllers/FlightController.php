<?php

namespace App\Http\Controllers;

use App\Models\Flight;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class FlightController extends Controller
{
    public function index(Request $request)
    {
        $query = Flight::with('airline');

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by date
        if ($request->has('date')) {
            $date = Carbon::parse($request->date);
            $query->whereDate('scheduled_time', $date);
        } else {
            // Default: today's flights
            $query->whereDate('scheduled_time', Carbon::today());
        }

        // Search
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('flight_number', 'like', "%{$search}%")
                    ->orWhere('destination_city', 'like', "%{$search}%")
                    ->orWhere('destination_code', 'like', "%{$search}%")
                    ->orWhereHas('airline', function ($q2) use ($search) {
                        $q2->where('name', 'like', "%{$search}%")
                            ->orWhere('code', 'like', "%{$search}%");
                    });
            });
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'scheduled_time');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $flights = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $flights->items(),
            'pagination' => [
                'current_page' => $flights->currentPage(),
                'per_page' => $flights->perPage(),
                'total' => $flights->total(),
                'last_page' => $flights->lastPage(),
                'from' => $flights->firstItem(),
                'to' => $flights->lastItem(),
            ],
            'statuses' => Flight::getStatuses(),
        ]);
    }

    public function show(Flight $flight)
    {
        $flight->load('airline');

        return response()->json([
            'success' => true,
            'data' => $flight,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'flight_number' => 'required|string|max:10',
            'airline_id' => 'required|exists:airlines,id',
            'destination_city' => 'required|string|max:100',
            'destination_code' => 'required|string|max:5',
            'scheduled_time' => 'required|date',
            'estimated_time' => 'nullable|date',
            'gate' => 'nullable|string|max:10',
            'terminal' => 'nullable|string|max:10',
            'status' => 'required|in:on_time,delayed,boarding,gate_closed,departed,cancelled',
            'remarks' => 'nullable|string|max:255',
            'is_international' => 'boolean',
        ]);

        $flight = Flight::create($validated);
        $flight->load('airline');

        return response()->json([
            'success' => true,
            'message' => 'Flight created successfully',
            'data' => $flight,
        ], 201);
    }

    public function update(Request $request, Flight $flight)
    {
        $validated = $request->validate([
            'flight_number' => 'sometimes|required|string|max:10',
            'airline_id' => 'sometimes|required|exists:airlines,id',
            'destination_city' => 'sometimes|required|string|max:100',
            'destination_code' => 'sometimes|required|string|max:5',
            'scheduled_time' => 'sometimes|required|date',
            'estimated_time' => 'nullable|date',
            'gate' => 'nullable|string|max:10',
            'terminal' => 'nullable|string|max:10',
            'status' => 'sometimes|required|in:on_time,delayed,boarding,gate_closed,departed,cancelled',
            'remarks' => 'nullable|string|max:255',
            'is_international' => 'boolean',
        ]);

        $flight->update($validated);
        $flight->load('airline');

        return response()->json([
            'success' => true,
            'message' => 'Flight updated successfully',
            'data' => $flight,
        ]);
    }

    public function destroy(Flight $flight)
    {
        $flight->delete();

        return response()->json([
            'success' => true,
            'message' => 'Flight deleted successfully',
        ]);
    }

    public function updateStatus(Request $request, Flight $flight)
    {
        $validated = $request->validate([
            'status' => 'required|in:on_time,delayed,boarding,gate_closed,departed,cancelled',
        ]);

        $flight->update($validated);
        $flight->load('airline');

        return response()->json([
            'success' => true,
            'message' => 'Flight status updated successfully',
            'data' => $flight,
        ]);
    }

    public function stats()
    {
        $today = Carbon::today();

        $stats = [
            'total' => Flight::whereDate('scheduled_time', $today)->count(),
            'on_time' => Flight::whereDate('scheduled_time', $today)->where('status', 'on_time')->count(),
            'delayed' => Flight::whereDate('scheduled_time', $today)->where('status', 'delayed')->count(),
            'boarding' => Flight::whereDate('scheduled_time', $today)->where('status', 'boarding')->count(),
            'departed' => Flight::whereDate('scheduled_time', $today)->where('status', 'departed')->count(),
            'cancelled' => Flight::whereDate('scheduled_time', $today)->where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
