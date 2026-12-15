<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  color: { type: String, default: '#ff5b4d' },
  size: { type: Number, default: 7 },
  tool: { type: String, default: 'brush' },
  stamp: { type: String, default: '✦' },
})
const emit = defineEmits(['update:modelValue'])
const canvas = ref(null)
const localStrokes = ref([...props.modelValue])
let resizeObserver
let drawing = false

function drawStroke(context, stroke, width, height) {
  if (!stroke.points?.length) return
  const first = stroke.points[0]
  if (stroke.tool === 'stamp') {
    context.save()
    context.font = `${Math.max(28, stroke.size * 5)}px system-ui, sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(stroke.stamp || '✦', first.x * width, first.y * height)
    context.restore()
    return
  }
  context.save()
  context.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over'
  context.strokeStyle = stroke.color || '#ff5b4d'
  context.lineWidth = stroke.size || 6
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  context.moveTo(first.x * width, first.y * height)
  if (stroke.points.length === 1) {
    context.lineTo(first.x * width + 0.1, first.y * height + 0.1)
  } else {
    for (const point of stroke.points.slice(1)) context.lineTo(point.x * width, point.y * height)
  }
  context.stroke()
  context.restore()
}

function redraw() {
  const element = canvas.value
  if (!element) return
  const rect = element.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const ratio = window.devicePixelRatio || 1
  element.width = Math.floor(rect.width * ratio)
  element.height = Math.floor(rect.height * ratio)
  const context = element.getContext('2d')
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, rect.width, rect.height)
  for (const stroke of localStrokes.value) drawStroke(context, stroke, rect.width, rect.height)
}

function position(event) {
  const rect = canvas.value.getBoundingClientRect()
  return {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
  }
}

function pointerDown(event) {
  drawing = true
  canvas.value.setPointerCapture(event.pointerId)
  if (props.tool === 'stamp') {
    localStrokes.value.push({ tool: 'stamp', stamp: props.stamp, size: props.size, points: [position(event)] })
    commit()
    return
  }
  localStrokes.value.push({ tool: props.tool, color: props.color, size: props.size, points: [position(event)] })
  redraw()
}

function pointerMove(event) {
  if (!drawing || props.tool === 'stamp') return
  const stroke = localStrokes.value.at(-1)
  stroke.points.push(position(event))
  redraw()
}

function pointerUp() {
  if (!drawing) return
  drawing = false
  commit()
}

function commit() {
  emit('update:modelValue', localStrokes.value.map((stroke) => ({ ...stroke, points: [...stroke.points] })))
}

function undo() {
  localStrokes.value = localStrokes.value.slice(0, -1)
  redraw()
  commit()
}

function clear() {
  localStrokes.value = []
  redraw()
  commit()
}

function addStamp() {
  localStrokes.value.push({ tool: 'stamp', stamp: props.stamp, size: props.size, points: [{ x: 0.5, y: 0.5 }] })
  redraw()
  commit()
}

function toDataUrl() {
  if (!canvas.value) return ''
  const source = canvas.value
  const scale = Math.min(1, 640 / Math.max(source.width, source.height))
  const thumbnail = document.createElement('canvas')
  thumbnail.width = Math.max(1, Math.round(source.width * scale))
  thumbnail.height = Math.max(1, Math.round(source.height * scale))
  const context = thumbnail.getContext('2d')
  context.fillStyle = '#f4f1e9'
  context.fillRect(0, 0, thumbnail.width, thumbnail.height)
  context.drawImage(source, 0, 0, thumbnail.width, thumbnail.height)
  return thumbnail.toDataURL('image/jpeg', 0.72)
}

function setStrokes(strokes) {
  localStrokes.value = [...(strokes || [])]
  nextTick(redraw)
}

watch(() => props.modelValue, (value) => {
  localStrokes.value = [...(value || [])]
  nextTick(redraw)
}, { deep: true })

onMounted(() => {
  redraw()
  resizeObserver = new ResizeObserver(redraw)
  resizeObserver.observe(canvas.value)
})
onUnmounted(() => resizeObserver?.disconnect())

defineExpose({ undo, clear, addStamp, toDataUrl, setStrokes })
</script>

<template>
  <div class="canvas-frame">
    <canvas
      ref="canvas"
      class="drawing-canvas"
      aria-label="Lienzo para dibujar con ratón o pantalla táctil. Para teclado, usa el botón Añadir sello."
      @pointerdown="pointerDown"
      @pointermove="pointerMove"
      @pointerup="pointerUp"
      @pointercancel="pointerUp"
      @pointerleave="pointerUp"
    ></canvas>
    <span class="canvas-grain" aria-hidden="true"></span>
  </div>
</template>
