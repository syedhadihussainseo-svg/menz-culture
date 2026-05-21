import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer, Rect } from 'react-konva'
import { useDropzone } from 'react-dropzone'
import { Upload, Type, RotateCcw, Download, Save, Check, FlipHorizontal, Minus, Plus } from 'lucide-react'
import useDesignStore from '../store/designStore'
import useCartStore from '../store/cartStore'
import PageTransition from '../components/PageTransition'

// ─── Constants ────────────────────────────────────────────────────────────────

const STYLE_OPTIONS = [
  { value: 'tshirt', label: 'T-SHIRT' },
  { value: 'hoodie', label: 'HOODIE' },
  { value: 'polo', label: 'POLO' },
]

const COLOR_SWATCHES = [
  '#FFFFFF', '#1A1A1A', '#1C3A5E', '#8B0000',
  '#2D5A27', '#8B6914', '#4A4A4A', '#C0392B',
  '#1ABC9C', '#8E44AD', '#E67E22', '#ECF0F1',
]

const TEXT_COLOR_SWATCHES = [
  '#000000', '#FFFFFF', '#C9A84C', '#E63946',
  '#1C3A5E', '#2D5A27', '#E67E22', '#8E44AD',
]

const FONT_OPTIONS = [
  'Bebas Neue',
  'DM Sans',
  'Impact',
  'Courier New',
  'Playfair Display',
]

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const STAGE_WIDTH = 500
const STAGE_HEIGHT = 600


// ─── Toast component ──────────────────────────────────────────────────────────
function Toast({ message, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2000)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-8 right-8 z-50 flex items-center gap-3 bg-[#C9A84C] text-[#080808] px-6 py-4 rounded font-display tracking-widest text-sm shadow-2xl"
    >
      <Check size={16} />
      {message}
    </motion.div>
  )
}

// ─── Section label ─────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <p className="font-display text-[#C9A84C] text-sm tracking-widest mb-3">
      {children}
    </p>
  )
}

// ─── Main DesignTool Page ──────────────────────────────────────────────────────
export default function DesignTool() {
  // ── store state ──
  const {
    selectedStyle, setStyle,
    selectedColor, setColor,
    uploadedImage, setImage, removeImage,
    textLayers, addTextLayer, updateTextLayer,
    selectedSize, setSize,
    quantity, setQty,
    viewSide, setViewSide,
    selectedLayerId, setSelectedLayer,
    zoom, setZoom,
    saveDesign,
    resetDesign,
  } = useDesignStore()

  const { addItem } = useCartStore()

  // ── local state ──
  const [textInput, setTextInput] = useState('')
  const [fontFamily, setFontFamily] = useState('Bebas Neue')
  const [fontSize, setFontSize] = useState(48)
  const [textColor, setTextColor] = useState('#FFFFFF')
  const [rotation, setRotation] = useState(0)
  const [toastMessage, setToastMessage] = useState('')
  const [konvaImage, setKonvaImage] = useState(null)

  // ── refs ──
  const stageRef = useRef(null)
  const layerRef = useRef(null)
  const transformerRef = useRef(null)

  // ── load uploaded image into Konva ──
  useEffect(() => {
    if (!uploadedImage) {
      setKonvaImage(null)
      return
    }
    const img = new window.Image()
    img.onload = () => setKonvaImage(img)
    img.src = uploadedImage
  }, [uploadedImage])

  // ── attach transformer to selected node ──
  useEffect(() => {
    if (transformerRef.current && selectedLayerId && layerRef.current) {
      const node = layerRef.current.findOne('#' + selectedLayerId)
      if (node) {
        transformerRef.current.nodes([node])
        transformerRef.current.getLayer().batchDraw()
      } else {
        transformerRef.current.nodes([])
      }
    }
  }, [selectedLayerId])

  // ── update selected layer rotation ──
  useEffect(() => {
    if (selectedLayerId && layerRef.current) {
      const node = layerRef.current.findOne('#' + selectedLayerId)
      if (node) {
        node.rotation(rotation)
        layerRef.current.batchDraw()
      }
    }
  }, [rotation, selectedLayerId])

  // ── dropzone ──
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataURL = e.target.result
      setImage(dataURL)
    }
    reader.readAsDataURL(file)
  }, [setImage])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  // ── add text layer ──
  const handleAddText = () => {
    if (!textInput.trim()) return
    addTextLayer({
      text: textInput.trim(),
      fontFamily,
      fontSize,
      fill: textColor,
      x: 200,
      y: 200,
      draggable: true,
    })
    setTextInput('')
  }

  // ── flip horizontal ──
  const handleFlip = () => {
    if (selectedLayerId && layerRef.current) {
      const node = layerRef.current.findOne('#' + selectedLayerId)
      if (node) {
        node.scaleX(node.scaleX() * -1)
        layerRef.current.batchDraw()
      }
    }
  }

  // ── add to cart ──
  const handleAddToCart = () => {
    if (!selectedSize) {
      showToast('PLEASE SELECT A SIZE')
      return
    }
    addItem({
      id: `custom-design-${Date.now()}`,
      name: `Custom ${selectedStyle.toUpperCase()}`,
      price: 49.99,
      size: selectedSize,
      color: selectedColor,
      quantity,
      style: selectedStyle,
      isCustomDesign: true,
      image: null,
    })
    showToast('ADDED TO CART!')
  }

  // ── save design ──
  const handleSave = () => {
    saveDesign()
    showToast('DESIGN SAVED!')
  }

  // ── download preview ──
  const handleDownload = () => {
    if (!stageRef.current) return
    const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 })
    const a = document.createElement('a')
    a.href = dataURL
    a.download = `menz-custom-design-${Date.now()}.png`
    a.click()
  }

  // ── toast ──
  const showToast = (msg) => {
    setToastMessage(msg)
  }

  // ── stage scale for responsive ──
  const [stageScale, setStageScale] = useState(1)
  const canvasContainerRef = useRef(null)

  useEffect(() => {
    const updateScale = () => {
      if (canvasContainerRef.current) {
        const containerW = canvasContainerRef.current.offsetWidth
        const maxW = Math.min(containerW - 48, STAGE_WIDTH)
        setStageScale(maxW / STAGE_WIDTH)
      }
    }
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  const finalScale = stageScale * zoom

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <PageTransition>
      <div className="flex flex-col lg:flex-row min-h-screen bg-[#080808] font-body">

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* LEFT PANEL — Controls                                              */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <div
          className="w-full lg:w-[40%] bg-[#111111] overflow-y-auto lg:sticky lg:top-0 lg:h-screen p-6 flex flex-col gap-8 border-r border-[#222222]"
        >
          {/* Header */}
          <div>
            <h1 className="font-display text-2xl text-[#F0EDE8] tracking-widest leading-none">
              CUSTOM DESIGN STUDIO
            </h1>
            <div className="mt-2 h-px bg-[#C9A84C] w-16" />
          </div>

          {/* ── 01 CHOOSE STYLE ─────────────────────────────────────────── */}
          <div>
            <SectionLabel>01 — CHOOSE STYLE</SectionLabel>
            <div className="flex gap-2 flex-wrap">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStyle(opt.value)}
                  className={`border px-4 py-2 font-display text-sm tracking-widest transition-all ${
                    selectedStyle === opt.value
                      ? 'border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/10'
                      : 'border-[#222222] text-[#6B6B6B] hover:border-[#C9A84C]/50 hover:text-[#F0EDE8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── 02 PICK COLOR ───────────────────────────────────────────── */}
          <div>
            <SectionLabel>02 — PICK COLOR</SectionLabel>
            <div className="grid grid-cols-6 gap-2">
              {COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  onClick={() => setColor(hex)}
                  className="w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-transparent"
                  style={{
                    backgroundColor: hex,
                    boxShadow: selectedColor === hex ? '0 0 0 2px #C9A84C' : 'none',
                  }}
                  title={hex}
                />
              ))}
            </div>
            <p className="text-[#6B6B6B] text-xs mt-2 font-body">
              Selected: <span className="text-[#F0EDE8]">{selectedColor}</span>
            </p>
          </div>

          {/* ── 03 UPLOAD ARTWORK ───────────────────────────────────────── */}
          <div>
            <SectionLabel>03 — UPLOAD ARTWORK</SectionLabel>

            {uploadedImage ? (
              <div className="flex items-center gap-3 p-3 bg-[#161616] border border-[#222222] rounded">
                <img
                  src={uploadedImage}
                  alt="Uploaded artwork"
                  className="w-12 h-12 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="text-[#F0EDE8] text-sm font-body">Artwork loaded</p>
                  <p className="text-[#6B6B6B] text-xs">Drag to reposition on canvas</p>
                </div>
                <button
                  onClick={removeImage}
                  className="text-[#6B6B6B] hover:text-[#E63946] transition-colors w-6 h-6 flex items-center justify-center text-lg leading-none"
                >
                  ×
                </button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-[#C9A84C] bg-[#C9A84C]/5'
                    : 'border-[#222222] hover:border-[#C9A84C] bg-[#111111]'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="text-[#C9A84C] mx-auto mb-3" size={28} />
                <p className="text-[#6B6B6B] text-sm font-body">Drop PNG, JPG, or SVG</p>
                <p className="text-[#6B6B6B] text-xs mt-1">or click to browse</p>
                <p className="text-[#6B6B6B] text-xs mt-2 opacity-60">Max 10MB</p>
              </div>
            )}
          </div>

          {/* ── 04 ADD TEXT ─────────────────────────────────────────────── */}
          <div>
            <SectionLabel>04 — ADD TEXT</SectionLabel>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddText()}
                placeholder="Enter your text..."
                className="bg-[#161616] border border-[#222222] focus:border-[#C9A84C] outline-none p-3 w-full font-body text-[#F0EDE8] rounded placeholder-[#6B6B6B] transition-colors text-sm"
              />

              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="bg-[#161616] border border-[#222222] focus:border-[#C9A84C] outline-none p-3 w-full font-body text-[#F0EDE8] rounded transition-colors text-sm cursor-pointer"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: f }}>
                    {f}
                  </option>
                ))}
              </select>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#6B6B6B] text-xs font-body">Font Size</span>
                  <span className="text-[#F0EDE8] text-xs font-body">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={120}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-[#C9A84C] cursor-pointer"
                />
              </div>

              <div>
                <span className="text-[#6B6B6B] text-xs font-body block mb-2">Text Color</span>
                <div className="flex gap-2 flex-wrap">
                  {TEXT_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setTextColor(hex)}
                      className="w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 border-transparent"
                      style={{
                        backgroundColor: hex,
                        boxShadow: textColor === hex ? '0 0 0 2px #C9A84C' : 'none',
                        border: hex === '#FFFFFF' ? '1px solid #333' : undefined,
                      }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddText}
                disabled={!textInput.trim()}
                className="w-full bg-[#C9A84C] text-[#080808] font-display tracking-widest py-3 text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-opacity rounded-sm"
              >
                ADD TEXT TO SHIRT
              </motion.button>

              {/* Text layers list */}
              {textLayers.length > 0 && (
                <div className="flex flex-col gap-1 mt-1">
                  {textLayers.map((layer) => (
                    <div
                      key={layer.id}
                      onClick={() => setSelectedLayer(layer.id)}
                      className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer border transition-colors ${
                        selectedLayerId === layer.id
                          ? 'border-[#C9A84C] bg-[#C9A84C]/10'
                          : 'border-[#222222] bg-[#161616] hover:border-[#C9A84C]/40'
                      }`}
                    >
                      <span
                        className="text-xs text-[#F0EDE8] truncate max-w-[160px]"
                        style={{ fontFamily: layer.fontFamily }}
                      >
                        {layer.text}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          useDesignStore.getState().removeTextLayer(layer.id)
                        }}
                        className="text-[#6B6B6B] hover:text-[#E63946] transition-colors ml-2 text-base leading-none"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── 05 ADJUST ───────────────────────────────────────────────── */}
          <div>
            <SectionLabel>05 — ADJUST</SectionLabel>
            <div className="flex flex-col gap-4">
              {/* Front / Back toggle */}
              <div className="flex gap-2">
                {['front', 'back'].map((side) => (
                  <button
                    key={side}
                    onClick={() => setViewSide(side)}
                    className={`flex-1 py-2 font-display text-sm tracking-widest transition-all border rounded-sm ${
                      viewSide === side
                        ? 'bg-[#C9A84C] text-[#080808] border-[#C9A84C]'
                        : 'border-[#222222] text-[#6B6B6B] hover:border-[#C9A84C]/50'
                    }`}
                  >
                    {side.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Rotation slider */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#6B6B6B] text-xs font-body">Rotation</span>
                  <span className="text-[#F0EDE8] text-xs font-body">{rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full accent-[#C9A84C] cursor-pointer"
                />
              </div>

              {/* Flip horizontal */}
              <button
                onClick={handleFlip}
                className="flex items-center gap-2 border border-[#222222] text-[#6B6B6B] px-4 py-2 hover:border-[#C9A84C] hover:text-[#F0EDE8] transition-colors font-body text-sm rounded-sm w-fit"
              >
                <FlipHorizontal size={14} />
                Flip Horizontal
              </button>

              {/* Reset */}
              <button
                onClick={() => {
                  setRotation(0)
                  resetDesign()
                  showToast('DESIGN RESET')
                }}
                className="flex items-center gap-2 border border-[#222222] text-[#6B6B6B] px-4 py-2 hover:border-[#E63946]/60 hover:text-[#E63946] transition-colors font-body text-sm rounded-sm w-fit"
              >
                <RotateCcw size={14} />
                Reset Design
              </button>
            </div>
          </div>

          {/* ── 06 SIZE & QTY ───────────────────────────────────────────── */}
          <div>
            <SectionLabel>06 — SIZE &amp; QTY</SectionLabel>
            <div className="flex flex-col gap-4">
              {/* Size pills */}
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-4 py-2 font-display text-sm tracking-widest transition-all rounded-sm border ${
                      selectedSize === s
                        ? 'bg-[#C9A84C] text-[#080808] border-[#C9A84C]'
                        : 'border-[#222222] text-[#6B6B6B] hover:border-[#C9A84C]/50 hover:text-[#F0EDE8]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Qty stepper */}
              <div className="flex items-center gap-0">
                <button
                  onClick={() => setQty(quantity - 1)}
                  className="w-10 h-10 flex items-center justify-center border border-[#222222] text-[#6B6B6B] hover:text-[#F0EDE8] hover:border-[#C9A84C]/50 transition-colors rounded-l-sm"
                >
                  <Minus size={14} />
                </button>
                <div className="w-14 h-10 flex items-center justify-center border-t border-b border-[#222222] text-[#F0EDE8] font-display text-lg">
                  {quantity}
                </div>
                <button
                  onClick={() => setQty(quantity + 1)}
                  disabled={quantity >= 99}
                  className="w-10 h-10 flex items-center justify-center border border-[#222222] text-[#6B6B6B] hover:text-[#F0EDE8] hover:border-[#C9A84C]/50 transition-colors rounded-r-sm disabled:opacity-40"
                >
                  <Plus size={14} />
                </button>
              </div>

              <p className="text-[#6B6B6B] text-xs font-body">
                Total: <span className="text-[#C9A84C] font-display text-base">${(49.99 * quantity).toFixed(2)}</span>
              </p>
            </div>
          </div>

          {/* ── ADD TO CART ─────────────────────────────────────────────── */}
          <div className="flex flex-col gap-3 pb-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddToCart}
              className="w-full h-14 bg-[#C9A84C] text-[#080808] font-display text-xl tracking-widest rounded-sm"
            >
              ADD TO CART — $49.99
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleSave}
              className="w-full h-12 border border-[#C9A84C] text-[#C9A84C] font-display tracking-widest text-sm flex items-center justify-center gap-2 rounded-sm hover:bg-[#C9A84C]/5 transition-colors"
            >
              <Save size={14} />
              SAVE DESIGN
            </motion.button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* RIGHT PANEL — Canvas Preview                                       */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <div
          className="w-full lg:w-[60%] lg:sticky lg:top-0 lg:h-screen flex flex-col items-center justify-center bg-[#080808] py-12 px-6"
          style={{
            backgroundImage: 'radial-gradient(circle, #222 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* View label */}
          <div className="flex items-center gap-3 mb-6">
            <span className="font-display text-[#6B6B6B] text-xs tracking-widest">
              {viewSide.toUpperCase()} VIEW
            </span>
            <span className="text-[#222222]">·</span>
            <span className="font-display text-[#6B6B6B] text-xs tracking-widest">
              {selectedStyle.toUpperCase()}
            </span>
          </div>

          {/* Canvas container */}
          <div
            ref={canvasContainerRef}
            className="relative w-full max-w-[560px]"
          >
            <div
              className="mx-auto overflow-hidden rounded shadow-2xl"
              style={{
                width: STAGE_WIDTH * finalScale,
                height: STAGE_HEIGHT * finalScale,
              }}
            >
              <Stage
                ref={stageRef}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
                scaleX={finalScale}
                scaleY={finalScale}
                style={{ display: 'block' }}
                onMouseDown={(e) => {
                  if (e.target === e.target.getStage()) {
                    setSelectedLayer(null)
                    if (transformerRef.current) {
                      transformerRef.current.nodes([])
                      transformerRef.current.getLayer()?.batchDraw()
                    }
                  }
                }}
              >
                {/* Layer 1 — Background + Shirt shape */}
                <Layer>
                  <Rect
                    x={0}
                    y={0}
                    width={STAGE_WIDTH}
                    height={STAGE_HEIGHT}
                    fill="#0d0d0d"
                  />
                  {/* Shirt silhouette using Rect regions */}
                  {/* Body */}
                  <Rect x={110} y={90} width={280} height={430} fill={selectedColor} cornerRadius={4} />
                  {/* Left sleeve */}
                  <Rect x={30} y={90} width={110} height={100} fill={selectedColor} />
                  {/* Right sleeve */}
                  <Rect x={360} y={90} width={110} height={100} fill={selectedColor} />
                  {/* Neck cutout cover */}
                  <Rect x={170} y={55} width={160} height={60} fill={selectedColor} cornerRadius={[40, 40, 0, 0]} />
                  {/* Collar indicator */}
                  <Rect x={170} y={55} width={160} height={60} fill="transparent" stroke="#33333366" strokeWidth={1} cornerRadius={[40, 40, 0, 0]} />
                  {/* Body border */}
                  <Rect x={110} y={90} width={280} height={430} fill="transparent" stroke="#33333366" strokeWidth={1} cornerRadius={4} />
                  {/* Printable area guide (dashed) */}
                  <Rect
                    x={150}
                    y={150}
                    width={200}
                    height={250}
                    fill="transparent"
                    stroke="#C9A84C"
                    strokeWidth={0.5}
                    dash={[6, 4]}
                    opacity={0.3}
                  />
                </Layer>

                {/* Layer 2 — Artwork + Text + Transformer */}
                <Layer ref={layerRef}>
                  {/* Uploaded image */}
                  {konvaImage && (
                    <KonvaImage
                      id="uploaded-image"
                      image={konvaImage}
                      x={150}
                      y={150}
                      width={200}
                      height={200}
                      draggable
                      onClick={() => setSelectedLayer('uploaded-image')}
                      onTap={() => setSelectedLayer('uploaded-image')}
                      onDragEnd={(e) => {
                        // position tracked by Konva internally
                      }}
                    />
                  )}

                  {/* Text layers */}
                  {textLayers.map((layer) => (
                    <KonvaText
                      key={layer.id}
                      id={String(layer.id)}
                      text={layer.text}
                      fontFamily={layer.fontFamily}
                      fontSize={layer.fontSize}
                      fill={layer.fill}
                      x={layer.x}
                      y={layer.y}
                      draggable={layer.draggable}
                      onClick={() => setSelectedLayer(layer.id)}
                      onTap={() => setSelectedLayer(layer.id)}
                      onDragEnd={(e) => {
                        updateTextLayer(layer.id, {
                          x: e.target.x(),
                          y: e.target.y(),
                        })
                      }}
                    />
                  ))}

                  {/* Transformer */}
                  <Transformer
                    ref={transformerRef}
                    boundBoxFunc={(oldBox, newBox) => {
                      if (newBox.width < 20 || newBox.height < 20) return oldBox
                      return newBox
                    }}
                    borderStroke="#C9A84C"
                    borderStrokeWidth={1.5}
                    anchorStroke="#C9A84C"
                    anchorFill="#080808"
                    anchorSize={8}
                    rotateEnabled
                    enabledAnchors={[
                      'top-left', 'top-right',
                      'bottom-left', 'bottom-right',
                      'middle-left', 'middle-right',
                    ]}
                  />
                </Layer>
              </Stage>
            </div>

            {/* Hint */}
            <p className="text-center text-[#6B6B6B] text-xs font-body mt-3 tracking-wide">
              Click elements to select · Drag to reposition · Handles to resize
            </p>
          </div>

          {/* ── Canvas Controls ──────────────────────────────────────────── */}
          <div className="mt-6 flex flex-col items-center gap-4 w-full max-w-[560px]">
            {/* Zoom controls */}
            <div className="flex items-center gap-0">
              <button
                onClick={() => setZoom(zoom - 0.1)}
                className="w-9 h-9 flex items-center justify-center border border-[#222222] text-[#6B6B6B] hover:text-[#F0EDE8] hover:border-[#C9A84C]/50 transition-colors rounded-l-sm"
              >
                <Minus size={13} />
              </button>
              <div className="px-4 h-9 flex items-center justify-center border-t border-b border-[#222222] text-[#F0EDE8] font-display text-sm min-w-[64px]">
                {Math.round(zoom * 100)}%
              </div>
              <button
                onClick={() => setZoom(zoom + 0.1)}
                className="w-9 h-9 flex items-center justify-center border border-[#222222] text-[#6B6B6B] hover:text-[#F0EDE8] hover:border-[#C9A84C]/50 transition-colors rounded-r-sm"
              >
                <Plus size={13} />
              </button>
            </div>

            {/* Download */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownload}
              className="flex items-center gap-2 border border-[#222222] text-[#6B6B6B] hover:border-[#C9A84C] hover:text-[#C9A84C] px-6 py-2.5 font-display text-sm tracking-widest transition-colors rounded-sm"
            >
              <Download size={14} />
              DOWNLOAD PREVIEW
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toastMessage && (
          <Toast
            key={toastMessage + Date.now()}
            message={toastMessage}
            onDone={() => setToastMessage('')}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  )
}
