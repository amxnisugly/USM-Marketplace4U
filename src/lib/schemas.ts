// src/lib/schemas.ts
import { z } from "zod";

// This is the enhanced security rulebook
export const productSchema = z.object({
  name: z.string()
    .min(3, "Product name is required")
    .max(50, "Name is too long")
    // SECURITY UPGRADE: This Regex only allows letters, numbers, spaces, and basic punctuation.
    // It strictly BLOCKS symbols like < > / which hackers use for scripts.
    .regex(/^[a-zA-Z0-9\s\-_().,]+$/, "Name contains invalid characters (No special symbols like < > allowed)"),
  
  price: z.coerce.number()
    .min(0.1, "Price must be greater than 0") // Ensure positive price
    .max(10000, "Price is too high"),
    
  category: z.enum(['Clothes', 'Gadgets', 'Books', 'Furniture', 'Other'], {
    required_error: 'You need to select a category.',
  }),
  
  condition: z.enum(['New', 'Like New', 'Good', 'Fair'], {
    required_error: 'You need to select a condition.',
  }),
  
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description is too long"),
    
  // We keep this optional here as the image upload is handled separately in your form
  imageUrl: z.string().optional(),
});