export const BUSINESS_TAXONOMY: Record<string, string[]> = {
  "Accommodation": ["Hotels", "Resorts", "Homestays", "Guest houses", "Hostels", "Campsites", "Eco-lodges"],
  "Food and dining": ["Restaurants", "Cafes", "Local food providers", "Traditional cuisine", "Bakeries"],
  "Travel and transport": ["Travel agencies", "Local transport providers", "Vehicle rental", "Tourist transport", "Trekking transport services"],
  "Tourism experiences": ["Local tour guides", "Trekking guides", "Cultural experiences", "Adventure activity providers", "Community tourism operators"],
  "Tourism support": ["Equipment rental", "Photography services", "Tourism information services", "Travel assistance", "Local handicraft shops"]
};

export const BUSINESS_CATEGORY_NAMES = Object.values(BUSINESS_TAXONOMY).flat();
