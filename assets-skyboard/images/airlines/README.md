# Airline Logos

This folder contains airline logo images.

## Logo URLs Used in Database

The database seeds use external URLs for airline logos. However, you can place local logos here and update the database accordingly.

### Recommended Logo Dimensions
- **Size:** 200x200 pixels (square)
- **Format:** PNG or SVG with transparent background
- **Naming:** Use airline code (e.g., `GA.png`, `JT.png`, `SQ.png`)

### Example Airlines
| Code | Airline Name |
|------|-------------|
| GA | Garuda Indonesia |
| JT | Lion Air |
| QG | Citilink |
| ID | Batik Air |
| SJ | Sriwijaya Air |
| IW | Wings Air |
| SQ | Singapore Airlines |
| MH | Malaysia Airlines |
| CX | Cathay Pacific |
| QR | Qatar Airways |
| EK | Emirates |
| TG | Thai Airways |

To use local logos, update the `logo_url` field in the airlines table to point to `http://localhost:8081/images/airlines/{code}.png`
