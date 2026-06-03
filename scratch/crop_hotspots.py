import os
from PIL import Image

HOTSPOTS = {
    "bedroom": [
        {"id": "backpack", "x": 370, "y": 780, "w": 180, "h": 160},
        {"id": "pants", "x": 180, "y": 480, "w": 140, "h": 90},
        {"id": "laptop", "x": 100, "y": 560, "w": 220, "h": 160},
        {"id": "crayon_holder", "x": 160, "y": 540, "w": 60, "h": 60},
        {"id": "fanny_pack", "x": 580, "y": 780, "w": 130, "h": 100},
        {"id": "hoodie", "x": 700, "y": 340, "w": 130, "h": 90},
        {"id": "shoes", "x": 460, "y": 570, "w": 150, "h": 120},
        {"id": "cigarettes", "x": 420, "y": 650, "w": 60, "h": 80},
        {"id": "drawers", "x": 250, "y": 780, "w": 120, "h": 120},
        {"id": "desk", "x": 0, "y": 500, "w": 500, "h": 420},
        {"id": "action_figure", "x": 740, "y": 620, "w": 70, "h": 80},
        {"id": "sneaker_boxes", "x": 80, "y": 820, "w": 100, "h": 120}
    ],
    "livingroom": [
        {"id": "sofa", "x": 500, "y": 370, "w": 400, "h": 350},
        {"id": "skateboard", "x": 15, "y": 540, "w": 90, "h": 200},
        {"id": "bags", "x": 670, "y": 780, "w": 120, "h": 90},
        {"id": "tv", "x": 210, "y": 390, "w": 210, "h": 200},
        {"id": "console", "x": 300, "y": 570, "w": 120, "h": 80},
        {"id": "bookcase", "x": 440, "y": 280, "w": 170, "h": 260},
        {"id": "jackets", "x": 80, "y": 360, "w": 140, "h": 340},
        {"id": "table", "x": 400, "y": 600, "w": 320, "h": 220},
        {"id": "poster", "x": 630, "y": 110, "w": 330, "h": 280},
        {"id": "sticker_wall", "x": 720, "y": 120, "w": 150, "h": 150},
        {"id": "console_table", "x": 280, "y": 550, "w": 150, "h": 110}
    ],
    "kitchen": [
        {"id": "fridge", "x": 610, "y": 310, "w": 350, "h": 490},
        {"id": "pantry", "x": 640, "y": 30, "w": 250, "h": 300},
        {"id": "snack_boxes", "x": 20, "y": 320, "w": 250, "h": 220},
        {"id": "table", "x": 10, "y": 320, "w": 440, "h": 420},
        {"id": "drawers", "x": 125, "y": 510, "w": 120, "h": 200},
        {"id": "shopping_bags", "x": 280, "y": 550, "w": 170, "h": 220}
    ],
    "plantroom": [
        {"id": "plants", "x": 10, "y": 100, "w": 340, "h": 680},
        {"id": "jars", "x": 350, "y": 260, "w": 220, "h": 300},
        {"id": "boxes", "x": 580, "y": 220, "w": 180, "h": 350},
        {"id": "cabinets", "x": 770, "y": 250, "w": 210, "h": 480},
        {"id": "drawers", "x": 330, "y": 620, "w": 470, "h": 360}
    ],
    "bathroom": [
        {"id": "toilet", "x": 250, "y": 400, "w": 200, "h": 300},
        {"id": "mirror", "x": 680, "y": 150, "w": 140, "h": 250},
        {"id": "sink", "x": 650, "y": 450, "w": 200, "h": 250},
        {"id": "cabinet", "x": 880, "y": 250, "w": 100, "h": 250},
        {"id": "window", "x": 100, "y": 100, "w": 200, "h": 200}
    ]
}

BASE_DIR = "/Users/marcopalumbo/PiccioneAtomico"
IMAGES_DIR = os.path.join(BASE_DIR, "assets", "images")
OUTPUT_BASE_DIR = os.path.join(IMAGES_DIR, "hotspots")

def crop_objects():
    for room, hotspots in HOTSPOTS.items():
        bg_path = os.path.join(IMAGES_DIR, f"{room}_bg.webp")
        if not os.path.exists(bg_path):
            print(f"Background {bg_path} not found, skipping room {room}")
            continue
            
        print(f"Processing room: {room}")
        img = Image.open(bg_path)
        
        print(f"  Background size (raw): {img.size}")
        img = img.resize((1000, 1000), Image.Resampling.LANCZOS)
        print(f"  Background size (resized): {img.size}")
        
        room_output_dir = os.path.join(OUTPUT_BASE_DIR, room)
        os.makedirs(room_output_dir, exist_ok=True)
        
        for hs in hotspots:
            x, y, w, h = hs["x"], hs["y"], hs["w"], hs["h"]
            box = (x, y, x + w, y + h)
            
            # Crop the bounding box
            cropped = img.crop(box)
            
            # Save as WebP
            out_path = os.path.join(room_output_dir, f"{hs['id']}.webp")
            cropped.save(out_path, "WEBP", quality=95)
            print(f"    Saved: {out_path} ({w}x{h})")

if __name__ == "__main__":
    crop_objects()
    print("Cropping complete!")
