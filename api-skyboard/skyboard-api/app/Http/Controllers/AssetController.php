<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AssetController extends Controller
{
    /**
     * Base URL for assets server
     */
    private $assetsBaseUrl = 'http://assets-skyboard';
    private $assetsPath = '/var/www/assets';

    /**
     * List all assets in a category
     */
    public function index(Request $request)
    {
        $category = $request->query('category', 'airlines');
        $path = $this->assetsPath . '/images/' . $category;

        $assets = [];

        if (is_dir($path)) {
            $files = scandir($path);
            foreach ($files as $file) {
                if ($file !== '.' && $file !== '..' && !is_dir($path . '/' . $file)) {
                    $extension = pathinfo($file, PATHINFO_EXTENSION);
                    if (in_array(strtolower($extension), ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'])) {
                        $filePath = $path . '/' . $file;
                        $assets[] = [
                            'id' => Str::uuid()->toString(),
                            'filename' => $file,
                            'name' => pathinfo($file, PATHINFO_FILENAME),
                            'extension' => $extension,
                            'category' => $category,
                            'url' => '/assets/images/' . $category . '/' . $file,
                            'full_url' => 'https://skyboard.local/assets/images/' . $category . '/' . $file,
                            'size' => filesize($filePath),
                            'size_formatted' => $this->formatBytes(filesize($filePath)),
                            'mime_type' => mime_content_type($filePath),
                            'created_at' => date('Y-m-d H:i:s', filectime($filePath)),
                            'modified_at' => date('Y-m-d H:i:s', filemtime($filePath)),
                        ];
                    }
                }
            }
        }

        // Sort by name
        usort($assets, function ($a, $b) {
            return strcmp($a['name'], $b['name']);
        });

        return response()->json([
            'success' => true,
            'data' => $assets,
            'category' => $category,
            'total' => count($assets)
        ]);
    }

    /**
     * Get available categories
     */
    public function categories()
    {
        $path = $this->assetsPath . '/images';
        $categories = [];

        if (is_dir($path)) {
            $dirs = scandir($path);
            foreach ($dirs as $dir) {
                if ($dir !== '.' && $dir !== '..' && is_dir($path . '/' . $dir)) {
                    $filesCount = count(array_filter(scandir($path . '/' . $dir), function ($f) use ($path, $dir) {
                        return $f !== '.' && $f !== '..' && !is_dir($path . '/' . $dir . '/' . $f);
                    }));

                    $categories[] = [
                        'name' => $dir,
                        'label' => ucfirst(str_replace(['_', '-'], ' ', $dir)),
                        'count' => $filesCount,
                        'path' => '/images/' . $dir
                    ];
                }
            }
        }

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    /**
     * Get promo images (public endpoint)
     */
    public function getPromos()
    {
        $path = $this->assetsPath . '/images/promos';
        $promos = [];

        if (is_dir($path)) {
            $files = scandir($path);
            foreach ($files as $file) {
                if ($file !== '.' && $file !== '..' && !is_dir($path . '/' . $file)) {
                    $extension = pathinfo($file, PATHINFO_EXTENSION);
                    if (in_array(strtolower($extension), ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
                        $promos[] = [
                            'filename' => $file,
                            'name' => pathinfo($file, PATHINFO_FILENAME),
                            'url' => 'https://skyboard.local/assets/images/promos/' . $file,
                        ];
                    }
                }
            }
        }

        return response()->json([
            'success' => true,
            'data' => $promos,
            'total' => count($promos)
        ]);
    }

    /**
     * Upload a new asset
     */
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,svg,webp|max:5120', // 5MB max
            'category' => 'required|string|max:50',
            'filename' => 'nullable|string|max:100'
        ]);

        $category = $request->input('category', 'airlines');
        $uploadPath = $this->assetsPath . '/images/' . $category;

        // Create category directory if not exists
        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }

        $file = $request->file('file');

        // Determine filename
        if ($request->has('filename') && $request->input('filename')) {
            $filename = Str::slug($request->input('filename')) . '.' . $file->getClientOriginalExtension();
        } else {
            $filename = $file->getClientOriginalName();
        }

        // Check if file already exists
        if (file_exists($uploadPath . '/' . $filename)) {
            // Add timestamp to make unique
            $name = pathinfo($filename, PATHINFO_FILENAME);
            $ext = pathinfo($filename, PATHINFO_EXTENSION);
            $filename = $name . '_' . time() . '.' . $ext;
        }

        // Move uploaded file
        $file->move($uploadPath, $filename);

        $filePath = $uploadPath . '/' . $filename;

        return response()->json([
            'success' => true,
            'message' => 'Asset uploaded successfully',
            'data' => [
                'filename' => $filename,
                'name' => pathinfo($filename, PATHINFO_FILENAME),
                'category' => $category,
                'url' => '/assets/images/' . $category . '/' . $filename,
                'full_url' => 'https://skyboard.local/assets/images/' . $category . '/' . $filename,
                'size' => filesize($filePath),
                'size_formatted' => $this->formatBytes(filesize($filePath)),
            ]
        ], 201);
    }

    /**
     * Rename an asset
     */
    public function update(Request $request, string $category, string $filename)
    {
        $request->validate([
            'new_filename' => 'required|string|max:100'
        ]);

        $oldPath = $this->assetsPath . '/images/' . $category . '/' . $filename;

        if (!file_exists($oldPath)) {
            return response()->json([
                'success' => false,
                'message' => 'Asset not found'
            ], 404);
        }

        $extension = pathinfo($filename, PATHINFO_EXTENSION);
        $newFilename = Str::slug($request->input('new_filename')) . '.' . $extension;
        $newPath = $this->assetsPath . '/images/' . $category . '/' . $newFilename;

        if (file_exists($newPath) && $oldPath !== $newPath) {
            return response()->json([
                'success' => false,
                'message' => 'A file with this name already exists'
            ], 422);
        }

        rename($oldPath, $newPath);

        return response()->json([
            'success' => true,
            'message' => 'Asset renamed successfully',
            'data' => [
                'old_filename' => $filename,
                'new_filename' => $newFilename,
                'url' => '/assets/images/' . $category . '/' . $newFilename,
                'full_url' => 'https://skyboard.local/assets/images/' . $category . '/' . $newFilename,
            ]
        ]);
    }

    /**
     * Delete an asset
     */
    public function destroy(string $category, string $filename)
    {
        $path = $this->assetsPath . '/images/' . $category . '/' . $filename;

        if (!file_exists($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Asset not found'
            ], 404);
        }

        unlink($path);

        return response()->json([
            'success' => true,
            'message' => 'Asset deleted successfully'
        ]);
    }

    /**
     * Create a new category
     */
    public function createCategory(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:50|regex:/^[a-z0-9_-]+$/'
        ]);

        $categoryName = $request->input('name');
        $path = $this->assetsPath . '/images/' . $categoryName;

        if (is_dir($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Category already exists'
            ], 422);
        }

        mkdir($path, 0755, true);

        return response()->json([
            'success' => true,
            'message' => 'Category created successfully',
            'data' => [
                'name' => $categoryName,
                'label' => ucfirst(str_replace(['_', '-'], ' ', $categoryName)),
                'count' => 0,
                'path' => '/images/' . $categoryName
            ]
        ], 201);
    }

    /**
     * Delete a category (only if empty)
     */
    public function deleteCategory(string $category)
    {
        $path = $this->assetsPath . '/images/' . $category;

        if (!is_dir($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }

        // Check if category is empty
        $files = array_diff(scandir($path), ['.', '..']);
        if (count($files) > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Category is not empty. Delete all assets first.'
            ], 422);
        }

        rmdir($path);

        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully'
        ]);
    }

    /**
     * Format bytes to human readable format
     */
    private function formatBytes($bytes, $precision = 2)
    {
        $units = ['B', 'KB', 'MB', 'GB'];

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, $precision) . ' ' . $units[$i];
    }
}
