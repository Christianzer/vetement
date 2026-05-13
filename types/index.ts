export interface Product {
  id: number
  name: string
  category: string
  price: number
  image: string
  badge: 'Nouveau' | 'Bestseller' | null
  description: string
}

export interface CartItem {
  productId: number
  qty: number
  size?: string
  color?: string
}

export interface CartItemWithProduct extends CartItem {
  product: Product
}

export interface CustomerInfo {
  firstName: string
  lastName: string
  phone: string
  city: string
  address: string
  notes: string
}
