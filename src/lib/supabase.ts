import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export const perfumeData = [
  { id: '1', name: 'Azzaro Most Wanted', image: '/assets/azzaromostwanted.jpg', price: 275 },
  { id: '2', name: 'Coffee', image: '/assets/coffee.jpg', price: 275 },
  { id: '3', name: 'Gucci Bloom', image: '/assets/guccibloom.jpg', price: 275 },
  { id: '4', name: 'Gucci Flora', image: '/assets/gucciflora.jpg', price: 275 },
  { id: '5', name: 'Mahogany', image: '/assets/mahagony.jpg', price: 275 },
  { id: '6', name: 'Miss Dior', image: '/assets/missdior.jpg', price: 275 },
  { id: '7', name: 'Oud Arabian', image: '/assets/oudarabian.jpg', price: 275 },
  { id: '8', name: 'RL Polo Sports', image: '/assets/rlpolosports.jpg', price: 275 },
  { id: '9', name: 'TF Noir Extreme', image: '/assets/tfnoirextreme.jpg', price: 275 },
  { id: '10', name: 'Vanilla Power', image: '/assets/vanillapower.jpg', price: 275 },
]
