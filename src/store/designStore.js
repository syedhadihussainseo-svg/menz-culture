import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useDesignStore = create(
  persist(
    (set, get) => ({
      selectedStyle: 'tshirt',
      selectedColor: '#FFFFFF',
      uploadedImage: null,
      textLayers: [],
      selectedSize: 'M',
      quantity: 1,
      viewSide: 'front',
      designName: 'My Design',
      selectedLayerId: null,
      zoom: 1,

      setStyle: (style) => set({ selectedStyle: style }),

      setColor: (color) => set({ selectedColor: color }),

      setImage: (imageURL) => set({ uploadedImage: imageURL }),

      removeImage: () => set({ uploadedImage: null }),

      addTextLayer: (textLayer) => {
        const id = Date.now()
        set(state => ({
          textLayers: [...state.textLayers, { id, ...textLayer }],
          selectedLayerId: id,
        }))
      },

      updateTextLayer: (id, updates) => {
        set(state => ({
          textLayers: state.textLayers.map(l => l.id === id ? { ...l, ...updates } : l),
        }))
      },

      removeTextLayer: (id) => {
        set(state => ({
          textLayers: state.textLayers.filter(l => l.id !== id),
          selectedLayerId: state.selectedLayerId === id ? null : state.selectedLayerId,
        }))
      },

      setSize: (size) => set({ selectedSize: size }),

      setQty: (quantity) => set({ quantity: Math.max(1, quantity) }),

      flipView: () => set(state => ({ viewSide: state.viewSide === 'front' ? 'back' : 'front' })),

      setViewSide: (side) => set({ viewSide: side }),

      setSelectedLayer: (id) => set({ selectedLayerId: id }),

      setZoom: (zoom) => set({ zoom: Math.min(2, Math.max(0.5, zoom)) }),

      saveDesign: () => {
        const state = get()
        const design = {
          selectedStyle: state.selectedStyle,
          selectedColor: state.selectedColor,
          uploadedImage: state.uploadedImage,
          textLayers: state.textLayers,
          selectedSize: state.selectedSize,
          quantity: state.quantity,
          viewSide: state.viewSide,
          designName: state.designName,
          savedAt: new Date().toISOString(),
        }
        localStorage.setItem('menz-saved-design', JSON.stringify(design))
        return design
      },

      loadDesign: () => {
        const saved = localStorage.getItem('menz-saved-design')
        if (saved) {
          const design = JSON.parse(saved)
          set(design)
        }
      },

      resetDesign: () => set({
        selectedColor: '#FFFFFF',
        uploadedImage: null,
        textLayers: [],
        selectedSize: 'M',
        quantity: 1,
        viewSide: 'front',
        designName: 'My Design',
        selectedLayerId: null,
        zoom: 1,
      }),
    }),
    {
      name: 'menz-design',
      partialize: state => ({
        selectedStyle: state.selectedStyle,
        selectedColor: state.selectedColor,
        selectedSize: state.selectedSize,
        quantity: state.quantity,
      }),
    }
  )
)

export default useDesignStore
