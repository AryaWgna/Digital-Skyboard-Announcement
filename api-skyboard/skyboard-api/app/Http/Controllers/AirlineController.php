<?php

namespace App\Http\Controllers;

use App\Models\Airline;
use Illuminate\Http\Request;

class AirlineController extends Controller
{
    public function index(Request $request)
    {
        $query = Airline::query();

        if ($request->has('active_only') && $request->active_only) {
            $query->where('is_active', true);
        }

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $airlines = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $airlines,
        ]);
    }

    public function show(Airline $airline)
    {
        $airline->load('flights');

        return response()->json([
            'success' => true,
            'data' => $airline,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:5|unique:airlines',
            'name' => 'required|string|max:100',
            'logo_url' => 'nullable|url',
            'country' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $airline = Airline::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Airline created successfully',
            'data' => $airline,
        ], 201);
    }

    public function update(Request $request, Airline $airline)
    {
        $validated = $request->validate([
            'code' => 'sometimes|required|string|max:5|unique:airlines,code,' . $airline->id,
            'name' => 'sometimes|required|string|max:100',
            'logo_url' => 'nullable|url',
            'country' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $airline->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Airline updated successfully',
            'data' => $airline,
        ]);
    }

    public function destroy(Airline $airline)
    {
        if ($airline->flights()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete airline with existing flights',
            ], 422);
        }

        $airline->delete();

        return response()->json([
            'success' => true,
            'message' => 'Airline deleted successfully',
        ]);
    }
}
