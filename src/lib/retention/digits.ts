/** Persian and Arabic-Indic digits to Latin ones, so a typed «۱۳۶۵» reads as 1365. */
export const latinDigits = (s: string) => s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
