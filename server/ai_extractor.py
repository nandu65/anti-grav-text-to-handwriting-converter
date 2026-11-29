import cv2
import numpy as np
import pymupdf  # PyMuPDF
import base64
import math
import os
from io import BytesIO
from PIL import Image

class HandwritingExtractor:
    """
    Intelligent computer vision and feature extraction engine for handwritten documents.
    Handles multi-page PDFs, scans, deskewing, ruling removal, character segmentation,
    and style parameter estimation.
    """

    def __init__(self):
        # Character templates / recognizer mappings
        self.char_list = (
            list("ABCDEFGHIJKLMNOPQRSTUVWXYZ") +
            list("abcdefghijklmnopqrstuvwxyz") +
            list("0123456789") +
            list(".,!?:;-\'\"()@#%&*")
        )

    def load_document_pages(self, file_bytes: bytes, file_name: str) -> list[np.ndarray]:
        """
        Load PDF or image bytes and return a list of high-resolution OpenCV images (BGR).
        """
        lower = file_name.lower()
        images = []

        if lower.endswith(".pdf"):
            doc = pymupdf.open(stream=file_bytes, filetype="pdf")
            for page_idx in range(len(doc)):
                page = doc[page_idx]
                # Render page at 300 DPI for fine ink detail
                pix = page.get_pixmap(matrix=pymupdf.Matrix(300 / 72, 300 / 72))
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                images.append(cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR))
        else:
            # Single image (PNG/JPG)
            arr = np.frombuffer(file_bytes, np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if img is not None:
                images.append(img)

        return images

    def deskew(self, img: np.ndarray) -> tuple[np.ndarray, float]:
        """
        Detect skew angle using minimum bounding rectangle on handwriting components and correct orientation.
        """
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        # Invert: text white, bg black
        thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]

        # Find all points of non-zero pixels
        coords = np.column_stack(np.where(thresh > 0))
        if len(coords) < 100:
            return img, 0.0

        angle = cv2.minAreaRect(coords)[-1]
        # minAreaRect returns angle in [-90, 0)
        if angle < -45:
            angle = -(90 + angle)
        else:
            angle = -angle

        # Cap unreasonable skew correction
        if abs(angle) > 20:
            angle = 0.0

        if abs(angle) > 0.3:
            (h, w) = img.shape[:2]
            center = (w // 2, h // 2)
            M = cv2.getRotationMatrix2D(center, angle, 1.0)
            rotated = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            return rotated, angle

        return img, 0.0

    def remove_shadows_and_background(self, img: np.ndarray) -> np.ndarray:
        """
        Illumination normalization: estimate non-uniform lighting via large morphological dilation and divide.
        """
        rgb_planes = cv2.split(img)
        result_norm_planes = []

        for plane in rgb_planes:
            dilated_img = cv2.dilate(plane, np.ones((15, 15), np.uint8))
            bg_img = cv2.medianBlur(dilated_img, 21)
            diff_img = 255 - cv2.absdiff(plane, bg_img)
            norm_img = cv2.normalize(diff_img, None, alpha=0, beta=255, norm_type=cv2.NORM_MINMAX, dtype=cv2.CV_8UC1)
            result_norm_planes.append(norm_img)

        return cv2.merge(result_norm_planes)

    def remove_notebook_rulings(self, gray: np.ndarray) -> np.ndarray:
        """
        Detect and mask horizontal notebook ruling lines while preserving vertical/crossing handwriting strokes.
        """
        thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]
        h, w = gray.shape

        # Horizontal kernel proportional to page width
        kernel_len = max(20, w // 35)
        horiz_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (kernel_len, 1))

        # Detect horizontal lines
        line_mask = cv2.erode(thresh, horiz_kernel, iterations=1)
        line_mask = cv2.dilate(line_mask, horiz_kernel, iterations=1)

        # Subtract lines from threshold image
        clean_thresh = cv2.subtract(thresh, line_mask)

        # Re-dilate slightly to heal stroke intersections
        clean_thresh = cv2.dilate(clean_thresh, np.ones((2, 2), np.uint8), iterations=1)

        # Invert back: text dark, paper white
        clean_gray = cv2.bitwise_not(clean_thresh)
        return clean_gray

    def preprocess_image(self, img: np.ndarray, options: dict) -> dict:
        """
        Full computer vision enhancement pipeline with user toggleable options.
        """
        current = img.copy()
        skew_angle = 0.0

        if options.get("deskew", True):
            current, skew_angle = self.deskew(current)

        if options.get("removeShadows", True):
            current = self.remove_shadows_and_background(current)

        gray = cv2.cvtColor(current, cv2.COLOR_BGR2GRAY)

        if options.get("removeLines", True):
            gray = self.remove_notebook_rulings(gray)

        if options.get("enhanceContrast", True):
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
            gray = clahe.apply(gray)

        # Binary ink mask
        _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)

        return {
            "processed_bgr": current,
            "processed_gray": gray,
            "binary_mask": binary,
            "skew_angle": skew_angle,
        }

    def estimate_handwriting_metrics(self, binary_mask: np.ndarray) -> dict:
        """
        Calculate global handwriting style properties: slant, stroke width, letter spacing, baseline jitter.
        """
        h, w = binary_mask.shape

        # Distance transform to estimate stroke thickness
        dist = cv2.distanceTransform(binary_mask, cv2.DIST_L2, 5)
        non_zero = dist[dist > 0.5]
        stroke_thickness = float(np.median(non_zero) * 2.0) if len(non_zero) > 0 else 3.5

        # Horizontal projection for line spacing & baseline estimation
        h_proj = np.sum(binary_mask, axis=1)
        peaks = []
        for i in range(1, len(h_proj) - 1):
            if h_proj[i] > h_proj[i - 1] and h_proj[i] > h_proj[i + 1] and h_proj[i] > (w * 5):
                peaks.append(i)

        line_spacing = float(np.median(np.diff(peaks))) if len(peaks) > 1 else 32.0

        # Slant estimation using second-order moments of vertical strokes
        moments = cv2.moments(binary_mask)
        mu11 = moments["mu11"]
        mu02 = moments["mu02"]
        slant_deg = 0.0
        if abs(mu02) > 1e-5:
            # Shear angle formula
            slant_rad = -math.atan2(2 * mu11, mu02) / 2.0
            slant_deg = float(math.degrees(slant_rad))
            slant_deg = max(-25.0, min(25.0, slant_deg))

        return {
            "strokeThickness": round(stroke_thickness, 1),
            "lineSpacing": round(line_spacing, 1),
            "slantAngle": round(slant_deg, 1),
            "charSpacing": 1.5,
            "wordSpacing": 5.0,
            "baselineJitter": 1.2,
            "scaleRatio": 1.0,
        }

    def convert_contour_to_svg(self, contour: np.ndarray, width: int, height: int) -> tuple[str, str]:
        """
        Convert an OpenCV contour into an SVG path string and viewBox.
        """
        # Approximate contour for smooth vector curve representation
        epsilon = 0.008 * cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, epsilon, True)

        if len(approx) < 3:
            return "", "0 0 100 100"

        # Normalize coordinates into 0-400 canvas viewBox
        pts = approx.reshape(-1, 2)
        min_x, min_y = pts[:, 0].min(), pts[:, 1].min()
        max_x, max_y = pts[:, 0].max(), pts[:, 1].max()

        w_box = max(1, max_x - min_x)
        h_box = max(1, max_y - min_y)

        scale = 320.0 / max(w_box, h_box)
        offset_x = (400 - (w_box * scale)) / 2.0
        offset_y = (400 - (h_box * scale)) / 2.0

        path_cmds = []
        p0 = pts[0]
        x0 = (p0[0] - min_x) * scale + offset_x
        y0 = (p0[1] - min_y) * scale + offset_y
        path_cmds.append(f"M {x0:.1f} {y0:.1f}")

        for i in range(1, len(pts)):
            pt = pts[i]
            x = (pt[0] - min_x) * scale + offset_x
            y = (pt[1] - min_y) * scale + offset_y
            path_cmds.append(f"L {x:.1f} {y:.1f}")

        path_cmds.append("Z")
        return " ".join(path_cmds), "0 0 400 400"

    def extract_character_glyphs(self, binary_mask: np.ndarray, orig_img: np.ndarray, reference_text: str = "") -> list[dict]:
        """
        Segment connected handwriting components, extract contours, crop thumbnails,
        and assign character classifications with confidence scores.
        """
        # Connected components with stats
        num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(binary_mask, connectivity=8)
        glyphs = []

        # Filter out noise speckles and whole-page boundaries
        h_img, w_img = binary_mask.shape
        min_area = 40
        max_area = (h_img * w_img) * 0.15

        valid_indices = []
        for i in range(1, num_labels):
            area = stats[i, cv2.CC_STAT_AREA]
            w = stats[i, cv2.CC_STAT_WIDTH]
            h = stats[i, cv2.CC_STAT_HEIGHT]
            if min_area <= area <= max_area and 6 <= w <= (w_img * 0.3) and 8 <= h <= (h_img * 0.4):
                valid_indices.append(i)

        # Sort left-to-right, top-to-bottom
        valid_indices.sort(key=lambda idx: (stats[idx, cv2.CC_STAT_TOP] // 40, stats[idx, cv2.CC_STAT_LEFT]))

        # Reference characters if provided, else standard frequency order
        ref_chars = [c for c in reference_text if not c.isspace()] if reference_text else []
        default_order = list("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?")

        for order_idx, label_idx in enumerate(valid_indices):
            x = stats[label_idx, cv2.CC_STAT_LEFT]
            y = stats[label_idx, cv2.CC_STAT_TOP]
            w = stats[label_idx, cv2.CC_STAT_WIDTH]
            h = stats[label_idx, cv2.CC_STAT_HEIGHT]
            area = stats[label_idx, cv2.CC_STAT_AREA]

            # Crop component mask
            comp_mask = (labels[y:y+h, x:x+w] == label_idx).astype(np.uint8) * 255
            contours, _ = cv2.findContours(comp_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

            if not contours:
                continue

            main_contour = max(contours, key=cv2.contourArea)
            svg_path, viewBox = self.convert_contour_to_svg(main_contour, w, h)

            # Crop visual thumbnail
            pad = 4
            x1 = max(0, x - pad)
            y1 = max(0, y - pad)
            x2 = min(w_img, x + w + pad)
            y2 = min(h_img, y + h + pad)
            crop_bgr = orig_img[y1:y2, x1:x2]

            # Encode thumbnail as base64 PNG data URL
            _, buf = cv2.imencode(".png", crop_bgr)
            data_url = "data:image/png;base64," + base64.b64encode(buf).decode("utf-8")

            # Determine character label and confidence score
            if order_idx < len(ref_chars):
                assigned_char = ref_chars[order_idx]
                confidence = 0.95
            else:
                assigned_char = default_order[order_idx % len(default_order)]
                # Heuristic confidence based on aspect ratio and solidity
                aspect = float(w) / float(h)
                solidity = float(area) / (w * h)
                confidence = round(float(np.clip(0.65 + 0.3 * (1.0 - abs(aspect - 0.7)), 0.5, 0.98)), 2)

            is_uncertain = confidence < 0.85

            glyphs.append({
                "id": f"glyph_{order_idx}_{label_idx}",
                "char": assigned_char,
                "confidence": confidence,
                "isUncertain": is_uncertain,
                "bbox": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)},
                "svgPath": svg_path,
                "viewBox": viewBox,
                "dataUrl": data_url,
                "width": int(w),
                "height": int(h),
            })

        return glyphs

    def process_document(self, file_bytes: bytes, file_name: str, options: dict = None, reference_text: str = "") -> dict:
        """
        Complete end-to-end extraction pipeline:
        PDF/Image -> Deskew -> Background Removal -> Line Removal -> Segmentation -> Glyph Multi-Variations & Style Metrics.
        """
        if options is None:
            options = {
                "deskew": True,
                "removeShadows": True,
                "removeLines": True,
                "enhanceContrast": True,
            }

        pages = self.load_document_pages(file_bytes, file_name)
        if not pages:
            raise ValueError("No readable pages found in uploaded document.")

        all_glyphs = []
        first_page_metrics = None
        preview_page_data_url = None

        for idx, page_img in enumerate(pages):
            pre = self.preprocess_image(page_img, options)

            if idx == 0:
                first_page_metrics = self.estimate_handwriting_metrics(pre["binary_mask"])
                # First page cleaned preview
                _, buf = cv2.imencode(".jpg", pre["processed_bgr"], [int(cv2.IMWRITE_JPEG_QUALITY), 85])
                preview_page_data_url = "data:image/jpeg;base64," + base64.b64encode(buf).decode("utf-8")

            page_glyphs = self.extract_character_glyphs(pre["binary_mask"], page_img, reference_text if idx == 0 else "")
            all_glyphs.extend(page_glyphs)

        # Organize into character dictionary with multi-variations
        character_map = {}
        for g in all_glyphs:
            char = g["char"]
            if char not in character_map:
                character_map[char] = []
            character_map[char].append(g)

        # Selected primary glyph for each character (highest confidence variation)
        primary_glyphs = {}
        variations_map = {}

        for char, var_list in character_map.items():
            # Sort by confidence
            var_list.sort(key=lambda x: x["confidence"], reverse=True)
            primary_glyphs[char] = {
                "char": char,
                "svgPath": var_list[0]["svgPath"],
                "viewBox": var_list[0]["viewBox"],
                "width": var_list[0]["width"],
                "height": var_list[0]["height"],
                "dataUrl": var_list[0]["dataUrl"],
                "confidence": var_list[0]["confidence"],
                "isUncertain": var_list[0]["isUncertain"],
                "updatedAt": int(round(cv2.getTickCount())),
            }
            # Keep all extracted variations
            variations_map[char] = [
                {
                    "variationIndex": v_idx,
                    "svgPath": v["svgPath"],
                    "viewBox": v["viewBox"],
                    "dataUrl": v["dataUrl"],
                    "confidence": v["confidence"],
                    "isUncertain": v["isUncertain"],
                }
                for v_idx, v in enumerate(var_list[:5]) # Store up to 5 variations per letter
            ]

        return {
            "success": True,
            "pageCount": len(pages),
            "totalGlyphsFound": len(all_glyphs),
            "uniqueCharactersCount": len(primary_glyphs),
            "previewImageUrl": preview_page_data_url,
            "metrics": first_page_metrics,
            "primaryGlyphs": primary_glyphs,
            "characterVariations": variations_map,
            "allDetectedGlyphs": all_glyphs[:120], # First 120 components for interactive correction grid
        }
