'use client'

import React, { useState, useEffect } from 'react'
import { X, Plus, Save, Loader, Euro, FileText, User, Calendar } from 'lucide-react'
import { useTheme } from '../../../contexts/ThemeContext'

interface InvoiceItem {
  name: string
  description: string
  quantity: number
  price: number
  total: number
}

interface InvoiceFormProps {
  isOpen: boolean
  onClose: () => void
  invoice?: any
  onSave: (invoiceData: any) => Promise<void>
}

const Modal = ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) => {
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 bg-background/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {children}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Sluiten"
        >
          <X size={24} />
        </button>
      </div>
    </div>
  )
}

export default function InvoiceForm({ isOpen, onClose, invoice, onSave }: InvoiceFormProps) {
  const { theme } = useTheme()
  const [formData, setFormData] = useState({
    customer_id: '',
    title: '',
    description: '',
    amount: 0,
    subtotal: 0,
    vat_rate: 0.21,
    vat_amount: 0,
    status: 'draft',
    due_date: '',
    items: [] as InvoiceItem[]
  })
  const [isLoading, setIsLoading] = useState(false)
  const [customers, setCustomers] = useState([])

  useEffect(() => {
    if (isOpen) {
      fetchCustomers()
    }
  }, [isOpen])

  useEffect(() => {
    if (invoice) {
      setFormData({
        customer_id: invoice.customer_id || '',
        title: invoice.title || '',
        description: invoice.description || '',
        amount: invoice.amount || 0,
        subtotal: invoice.subtotal || 0,
        vat_rate: invoice.vat_rate || 0.21,
        vat_amount: invoice.vat_amount || 0,
        status: invoice.status || 'draft',
        due_date: invoice.due_date ? new Date(invoice.due_date).toISOString().split('T')[0] : '',
        items: invoice.items ? (typeof invoice.items === 'string' ? JSON.parse(invoice.items) : invoice.items) : []
      })
    } else {
      // Reset for new invoice
      setFormData({
        customer_id: '',
        title: '',
        description: '',
        amount: 0,
        subtotal: 0,
        vat_rate: 0.21,
        vat_amount: 0,
        status: 'draft',
        due_date: '',
        items: []
      })
    }
  }, [invoice, isOpen])

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers')
      if (response.ok) {
        const data = await response.json()
        setCustomers(data.customers || [])
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { name: '', description: '', quantity: 1, price: 0, total: 0 }]
    }))
  }

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    setFormData(prev => {
      const newItems = [...prev.items]
      newItems[index] = { ...newItems[index], [field]: value }
      
      // Calculate total for this item
      if (field === 'quantity' || field === 'price') {
        newItems[index].total = newItems[index].quantity * newItems[index].price
      }
      
      // Calculate amounts for entire invoice
      const subtotal = newItems.reduce((sum, item) => sum + item.total, 0)
      const vatAmount = subtotal * prev.vat_rate
      const totalAmount = subtotal + vatAmount
      
      return { 
        ...prev, 
        items: newItems, 
        subtotal,
        vat_amount: vatAmount,
        amount: totalAmount 
      }
    })
  }

  const removeItem = (index: number) => {
    setFormData(prev => {
      const newItems = prev.items.filter((_, i) => i !== index)
      const subtotal = newItems.reduce((sum, item) => sum + item.total, 0)
      const vatAmount = subtotal * prev.vat_rate
      const totalAmount = subtotal + vatAmount
      return { 
        ...prev, 
        items: newItems, 
        subtotal,
        vat_amount: vatAmount,
        amount: totalAmount 
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error('Failed to save invoice:', error)
      // You can add error state handling here
    } finally {
      setIsLoading(false)
    }
  }

  const cardClass = theme === 'dark' 
    ? 'bg-card border-border text-foreground' 
    : 'bg-white border-border text-black'

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={`rounded-xl border ${cardClass} p-8 shadow-2xl`}>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <FileText className="w-6 h-6" />
          {invoice ? 'Factuur Bewerken' : 'Nieuwe Factuur Aanmaken'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customer_id" className="block text-sm font-medium mb-1">Klant *</label>
              <select
                id="customer_id"
                name="customer_id"
                value={formData.customer_id}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-card border-border text-foreground' 
                    : 'bg-card border-border text-black'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                required
                aria-label="Selecteer een klant"
              >
                <option value="">Selecteer een klant</option>
                {customers.map((customer: any) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} ({customer.email})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="vat_rate" className="block text-sm font-medium mb-1">BTW Tarief (%)</label>
              <input
                id="vat_rate"
                type="number"
                step="0.01"
                min="0"
                max="1"
                name="vat_rate"
                value={formData.vat_rate}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-card border-border text-foreground' 
                    : 'bg-card border-border text-black'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="0.21"
              />
            </div>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-1">Titel *</label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full p-3 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-card border-border text-foreground' 
                  : 'bg-card border-border text-black'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              required
              placeholder="Factuur voor website ontwikkeling"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1">Beschrijving</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full p-3 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-card border-border text-foreground' 
                  : 'bg-card border-border text-black'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              placeholder="Beschrijving van de geleverde diensten..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="status" className="block text-sm font-medium mb-1">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-card border-border text-foreground' 
                    : 'bg-card border-border text-black'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                aria-label="Status selecteren"
              >
                <option value="draft">Concept</option>
                <option value="sent">Verzonden</option>
                <option value="paid">Betaald</option>
                <option value="overdue">Achterstallig</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="due_date" className="block text-sm font-medium mb-1">Vervaldatum</label>
              <input
                id="due_date"
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                className={`w-full p-3 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-card border-border text-foreground' 
                    : 'bg-card border-border text-black'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
            
            <div>
              <label htmlFor="amount" className="block text-sm font-medium mb-1">Totaalbedrag</label>
              <div className="relative">
                <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  readOnly
                  className={`w-full pl-10 pr-3 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-card border-border text-foreground' 
                      : 'bg-card border-border text-black'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
            </div>
          </div>

          {/* Invoice Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Factuur Items</h3>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-foreground rounded-lg hover:bg-primary transition-colors"
              >
                <Plus className="w-4 h-4" />
                Item Toevoegen
              </button>
            </div>

            {formData.items.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nog geen items toegevoegd</p>
            ) : (
              <div className="space-y-4">
                {formData.items.map((item, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${
                    theme === 'dark' ? 'bg-card border-border' : 'bg-card border-border'
                  }`}>
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                      <div className="md:col-span-2">
                        <label htmlFor={`item-name-${index}`} className="block text-sm font-medium mb-1">Naam</label>
                        <input
                          id={`item-name-${index}`}
                          type="text"
                          value={item.name}
                          onChange={(e) => updateItem(index, 'name', e.target.value)}
                          className={`w-full p-2 rounded border ${
                            theme === 'dark' 
                              ? 'bg-card border-border text-foreground' 
                              : 'bg-white border-border text-black'
                          }`}
                          placeholder="Item naam"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor={`item-quantity-${index}`} className="block text-sm font-medium mb-1">Aantal</label>
                        <input
                          id={`item-quantity-${index}`}
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className={`w-full p-2 rounded border ${
                            theme === 'dark' 
                              ? 'bg-card border-border text-foreground' 
                              : 'bg-white border-border text-black'
                          }`}
                        />
                      </div>
                      
                      <div>
                        <label htmlFor={`item-price-${index}`} className="block text-sm font-medium mb-1">Prijs</label>
                        <input
                          id={`item-price-${index}`}
                          type="number"
                          step="0.01"
                          value={item.price}
                          onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value) || 0)}
                          className={`w-full p-2 rounded border ${
                            theme === 'dark' 
                              ? 'bg-card border-border text-foreground' 
                              : 'bg-white border-border text-black'
                          }`}
                        />
                      </div>
                      
                      <div>
                        <label htmlFor={`item-total-${index}`} className="block text-sm font-medium mb-1">Totaal</label>
                        <div className="relative">
                          <Euro className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input
                            id={`item-total-${index}`}
                            type="number"
                            step="0.01"
                            value={item.total}
                            readOnly
                            className={`w-full pl-8 pr-2 py-2 rounded border ${
                              theme === 'dark' 
                                ? 'bg-card border-border text-foreground' 
                                : 'bg-white border-border text-black'
                            }`}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="w-full p-2 bg-red-600 text-foreground rounded hover:bg-red-700 transition-colors"
                          aria-label={`Item ${index + 1} verwijderen`}
                        >
                          <X className="w-4 h-4 mx-auto" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t border-border dark:border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-border dark:border-border rounded-lg hover:bg-card dark:hover:bg-card transition-colors"
            >
              Annuleren
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary text-foreground rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Opslaan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {invoice ? 'Bijwerken' : 'Aanmaken'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}

