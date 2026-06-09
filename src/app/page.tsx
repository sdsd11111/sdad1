'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import { useSortable, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { v4 as uuidv4 } from 'uuid'

export type Etapa = 'nuevo' | 'en_conversacion' | 'cliente_potencial' | 'cliente_cerrado'

export interface Mensaje {
  id: string
  texto: string
  esBot: boolean
  timestamp: Date
}

export interface Conversacion {
  id: string
  nombreCliente: string
  email: string
  telefono: string
  etapa: Etapa
  ultimoMensaje: string
  ultimaActualizacion: Date
  mensajes: Mensaje[]
}

export interface Columna {
  id: Etapa
  titulo: string
  color: string
}

const COLUMNAS: Columna[] = [
  { id: 'nuevo', titulo: 'Leads Nuevos', color: 'bg-slate-700' },
  { id: 'en_conversacion', titulo: 'En Conversación', color: 'bg-slate-600' },
  { id: 'cliente_potencial', titulo: 'Cliente Potencial', color: 'bg-slate-500' },
  { id: 'cliente_cerrado', titulo: 'Cliente Cerrado', color: 'bg-slate-400' },
]

const crearFecha = (dias: number, horas: number = 0): Date => {
  return new Date(Date.now() - 1000 * 60 * 60 * 24 * dias - 1000 * 60 * 60 * horas)
}

const DATOS_EJEMPLO: Conversacion[] = [
  {
    id: uuidv4(),
    nombreCliente: 'Juan Pérez',
    email: 'juan@email.com',
    telefono: '+54 9 11 1234 5678',
    etapa: 'nuevo',
    ultimoMensaje: 'Hola, me interesa el servicio',
    ultimaActualizacion: crearFecha(0, 1),
    mensajes: [
      { id: uuidv4(), texto: 'Hola, me interesa el servicio de CRM', esBot: false, timestamp: crearFecha(0, 1) },
      { id: uuidv4(), texto: '¡Hola Juan! Gracias por contactarnos. ¿En qué puedo ayudarte?', esBot: true, timestamp: crearFecha(0, 0.5) },
      { id: uuidv4(), texto: 'Necesito algo para gestionar mis clientes', esBot: false, timestamp: crearFecha(0, 0.3) },
      { id: uuidv4(), texto: 'Perfecto, te cuento sobre nuestros planes', esBot: true, timestamp: crearFecha(0, 0.1) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'María García',
    email: 'maria@email.com',
    telefono: '+54 9 11 2345 6789',
    etapa: 'en_conversacion',
    ultimoMensaje: '¿Tienen planes para empresas?',
    ultimaActualizacion: crearFecha(1, 2),
    mensajes: [
      { id: uuidv4(), texto: '¿Tienen planes para empresas?', esBot: false, timestamp: crearFecha(1, 2) },
      { id: uuidv4(), texto: '¡Hola María! Sí, tenemos planes especiales para empresas. ¿Cuántos usuarios necesitas?', esBot: true, timestamp: crearFecha(1, 1) },
      { id: uuidv4(), texto: 'Somos como 50 personas', esBot: false, timestamp: crearFecha(0.5, 3) },
      { id: uuidv4(), texto: 'Para 50 usuarios te recomiendo el plan Enterprise', esBot: true, timestamp: crearFecha(0.5, 2) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Carlos López',
    email: 'carlos@email.com',
    telefono: '+54 9 11 3456 7890',
    etapa: 'cliente_potencial',
    ultimoMensaje: 'Necesito más información sobre precios',
    ultimaActualizacion: crearFecha(3, 5),
    mensajes: [
      { id: uuidv4(), texto: 'Quiero ver el presupuesto para mi empresa', esBot: false, timestamp: crearFecha(5, 2) },
      { id: uuidv4(), texto: '¡Hola Carlos! Con gusto te ayudo. ¿Qué tipo de negocio tienes?', esBot: true, timestamp: crearFecha(5, 1) },
      { id: uuidv4(), texto: 'Tengo una agencia de marketing digital', esBot: false, timestamp: crearFecha(4, 6) },
      { id: uuidv4(), texto: 'Perfecto, te envío los detalles. El plan Premium incluye todo lo que necesitas.', esBot: true, timestamp: crearFecha(3, 5) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Ana Martínez',
    email: 'ana@email.com',
    telefono: '+54 9 11 4567 8901',
    etapa: 'cliente_cerrado',
    ultimoMensaje: '¡Gracias por su compra!',
    ultimaActualizacion: crearFecha(7, 3),
    mensajes: [
      { id: uuidv4(), texto: 'Quiero contratar el servicio', esBot: false, timestamp: crearFecha(14, 4) },
      { id: uuidv4(), texto: '¡Excelente! Te envío el contrato.', esBot: true, timestamp: crearFecha(14, 3) },
      { id: uuidv4(), texto: 'Ya firmé el contrato', esBot: false, timestamp: crearFecha(10, 2) },
      { id: uuidv4(), texto: '¡Gracias por su compra!', esBot: true, timestamp: crearFecha(7, 3) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Pedro Sánchez',
    email: 'pedro@email.com',
    telefono: '+54 9 11 5678 9012',
    etapa: 'nuevo',
    ultimoMensaje: 'Quiero saber más',
    ultimaActualizacion: crearFecha(0, 0.2),
    mensajes: [
      { id: uuidv4(), texto: 'Quiero saber más sobre ustedes', esBot: false, timestamp: crearFecha(0, 0.2) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Sofia Reyes',
    email: 'sofia@email.com',
    telefono: '+54 9 11 8901 2345',
    etapa: 'en_conversacion',
    ultimoMensaje: '¿Cuándo podemos hablar?',
    ultimaActualizacion: crearFecha(2, 6),
    mensajes: [
      { id: uuidv4(), texto: 'Hola, tengo una consulta sobre el demo', esBot: false, timestamp: crearFecha(3, 5) },
      { id: uuidv4(), texto: '¡Hola Sofia! Con gusto te ayudo.', esBot: true, timestamp: crearFecha(3, 4) },
      { id: uuidv4(), texto: '¿Cuándo podemos hablar?', esBot: false, timestamp: crearFecha(2, 6) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Miguel Torres',
    email: 'miguel@email.com',
    telefono: '+54 9 11 7890 1234',
    etapa: 'cliente_cerrado',
    ultimoMensaje: 'Todo listo, gracias',
    ultimaActualizacion: crearFecha(5, 8),
    mensajes: [
      { id: uuidv4(), texto: 'Hola, quiero comprar el plan premium', esBot: false, timestamp: crearFecha(20, 3) },
      { id: uuidv4(), texto: '¡Perfecto! Te envío la información de pago', esBot: true, timestamp: crearFecha(20, 2) },
      { id: uuidv4(), texto: 'Todo listo, gracias', esBot: true, timestamp: crearFecha(5, 8) },
    ],
  },
  {
    id: uuidv4(),
    nombreCliente: 'Lucía Fernández',
    email: 'lucia@email.com',
    telefono: '+54 9 11 0123 4567',
    etapa: 'cliente_potencial',
    ultimoMensaje: '¿Hace falta capacitación?',
    ultimaActualizacion: crearFecha(6, 2),
    mensajes: [
      { id: uuidv4(), texto: 'Hola, quiero saber si dan capacitación', esBot: false, timestamp: crearFecha(8, 1) },
      { id: uuidv4(), texto: 'Sí, ofrecemos capacitación inicial incluida', esBot: true, timestamp: crearFecha(8, 0.5) },
      { id: uuidv4(), texto: '¿Hace falta capacitación?', esBot: false, timestamp: crearFecha(6, 2) },
    ],
  },
]

function CardMetrica({ titulo, valor, icono, cambio }: { titulo: string; valor: number; icono: string; cambio?: number }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm">{titulo}</p>
          <p className="text-3xl font-bold text-white mt-1">{valor}</p>
          {cambio !== undefined && (
            <p className={`text-xs mt-2 ${cambio >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {cambio >= 0 ? '↑' : '↓'} {Math.abs(cambio)}%
            </p>
          )}
        </div>
        <div className="text-3xl">{icono}</div>
      </div>
    </div>
  )
}

function CardConversacion({ conversacion, onClick }: { conversacion: Conversacion; onClick: () => void }) {
  const colorBorde = conversacion.etapa === 'nuevo' ? 'border-l-blue-500' :
    conversacion.etapa === 'en_conversacion' ? 'border-l-amber-500' :
    conversacion.etapa === 'cliente_potencial' ? 'border-l-orange-500' : 'border-l-green-500'

  return (
    <div onClick={onClick} className={`bg-slate-700 rounded-lg p-3 cursor-pointer hover:bg-slate-600 transition-colors border-l-4 ${colorBorde}`}>
      <div className="flex items-center justify-between">
        <div className="font-medium text-white truncate flex-1">{conversacion.nombreCliente}</div>
        <span className="text-xs bg-slate-600 px-2 py-1 rounded text-slate-300">
          {conversacion.mensajes.length} msgs
        </span>
      </div>
      <div className="text-sm text-slate-400 truncate mt-1">{conversacion.ultimoMensaje}</div>
    </div>
  )
}

function DraggableCard({ conversacion, onResumen }: { conversacion: Conversacion; onResumen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({ id: conversacion.id, data: { type: 'conversacion', conversacion } })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined
  
  if (isDragging) return <div className="bg-slate-600 opacity-50 rounded-lg h-20" />
  
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <CardConversacion conversacion={conversacion} onClick={onResumen} />
    </div>
  )
}

function ModalResumen({ conversacion, onClose, onDescargar }: { conversacion: Conversacion; onClose: () => void; onDescargar: () => void }) {
  const etapa = COLUMNAS.find(c => c.id === conversacion.etapa)
  const fechaInicio = conversacion.mensajes[0]?.timestamp
  const fechaUltimo = conversacion.ultimaActualizacion
  
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">{conversacion.nombreCliente}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl">×</button>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-slate-400 text-sm">Email</p>
              <p className="text-white">{conversacion.email}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Teléfono</p>
              <p className="text-white">{conversacion.telefono}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Etapa</p>
              <p className="text-white">{etapa?.titulo}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Mensajes</p>
              <p className="text-white">{conversacion.mensajes.length}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Última Actualización</p>
              <p className="text-white">{fechaUltimo.toLocaleDateString('es-AR')}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Duración</p>
              <p className="text-white">{Math.ceil((fechaUltimo.getTime() - (fechaInicio?.getTime() || fechaUltimo.getTime())) / (1000 * 60 * 60 * 24))} días</p>
            </div>
          </div>
          <div>
            <p className="text-slate-400 text-sm mb-2">Últimos mensajes:</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {conversacion.mensajes.slice(-5).map(msg => (
                <div key={msg.id} className={`p-2 rounded text-sm ${msg.esBot ? 'bg-slate-700 text-slate-200' : 'bg-blue-600/50 text-white'}`}>
                  <span className="font-medium">{msg.esBot ? 'Bot' : 'Cliente'}:</span> {msg.texto}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-700">
          <button onClick={onDescargar} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
            📥 Descargar Conversación
          </button>
        </div>
      </div>
    </div>
  )
}

function ColumnaKanban({ columna, conversaciones, onSelectConversacion }: {
  columna: Columna
  conversaciones: Conversacion[]
  onSelectConversacion: (c: Conversacion) => void
}) {
  const { setNodeRef } = useSortable({ id: columna.id, data: { type: 'columna', columna } })

  return (
    <div ref={setNodeRef} className="flex-1 min-w-[250px] bg-slate-800/50 rounded-xl p-3">
      <div className={`${columna.color} text-white font-semibold px-3 py-2 rounded-lg mb-3 flex justify-between`}>
        <span>{columna.titulo}</span>
        <span className="bg-white/20 px-2 rounded text-sm">{conversaciones.length}</span>
      </div>
      <div className="space-y-2 min-h-[300px]">
        {conversaciones.map((conv) => (
          <DraggableCard key={conv.id} conversacion={conv} onResumen={() => onSelectConversacion(conv)} />
        ))}
      </div>
    </div>
  )
}

function PanelDetalle({ conversacion, onClose, onEnviarMensaje }: {
  conversacion: Conversacion | null
  onClose: () => void
  onEnviarMensaje: (mensaje: string) => void
}) {
  const [mensaje, setMensaje] = useState('')
  if (!conversacion) return null

  const enviar = () => {
    if (mensaje.trim()) {
      onEnviarMensaje(mensaje)
      setMensaje('')
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-slate-800 z-50 flex flex-col border-l border-slate-700">
      <div className="bg-slate-900 p-4 flex justify-between items-center border-b border-slate-700">
        <div>
          <h2 className="font-bold text-white text-lg">{conversacion.nombreCliente}</h2>
          <p className="text-slate-400 text-sm">{conversacion.email}</p>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl">×</button>
      </div>

      <div className="p-4 border-b border-slate-700">
        <p className="text-sm text-slate-400">Teléfono: <span className="text-white">{conversacion.telefono}</span></p>
        <p className="text-sm text-slate-400">Etapa: <span className="text-white">{COLUMNAS.find(c => c.id === conversacion.etapa)?.titulo}</span></p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {conversacion.mensajes.length === 0 ? (
          <p className="text-slate-500 text-center">Sin mensajes aún</p>
        ) : (
          conversacion.mensajes.map((msg) => (
            <div key={msg.id} className={`p-3 rounded-lg max-w-[85%] ${msg.esBot ? 'bg-slate-700 text-slate-200' : 'bg-blue-600 text-white ml-auto'}`}>
              <p className="text-sm">{msg.texto}</p>
              <p className={`text-xs mt-1 ${msg.esBot ? 'text-slate-500' : 'text-blue-200'}`}>
                {msg.timestamp.toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && enviar()}
            placeholder="Escribir mensaje..."
            className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={enviar} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Enviar
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [conversaciones, setConversaciones] = useState<Conversacion[]>(DATOS_EJEMPLO)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [conversacionSeleccionada, setConversacionSeleccionada] = useState<Conversacion | null>(null)
  const [vistaActual, setVistaActual] = useState<'dashboard' | 'desarrollo'>('dashboard')
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [filtroFecha, setFiltroFecha] = useState<'todas' | 'hoy' | 'semana' | 'mes'>('todas')
  const [filtroEtapa, setFiltroEtapa] = useState<Etapa | 'todas'>('todas')
  const [mostrarResumen, setMostrarResumen] = useState(false)

  const handleDescargar = (conv: Conversacion) => {
    const texto = conv.mensajes.map(m => 
      `[${m.timestamp.toLocaleString('es-AR')}] ${m.esBot ? 'Bot' : conv.nombreCliente}: ${m.texto}`
    ).join('\n')
    const blob = new Blob([texto], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `conversacion_${conv.nombreCliente.replace(/ /g, '_')}_${conv.ultimaActualizacion.toLocaleDateString('es-AR').replace(/\//g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
    setMostrarResumen(false)
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const metricas = [
    { titulo: 'Total Conversaciones', valor: conversaciones.length, icono: '💬', cambio: 12 },
    { titulo: 'Leads Nuevos', valor: conversaciones.filter(c => c.etapa === 'nuevo').length, icono: '🆕', cambio: 8 },
    { titulo: 'En Conversación', valor: conversaciones.filter(c => c.etapa === 'en_conversacion').length, icono: '💭', cambio: -3 },
    { titulo: 'Clientes Cerrados', valor: conversaciones.filter(c => c.etapa === 'cliente_cerrado').length, icono: '🎉', cambio: 25 },
  ]

  const filtrarPorFecha = (convs: Conversacion[]): Conversacion[] => {
    const ahora = new Date()
    return convs.filter(c => {
      const diffDias = (ahora.getTime() - c.ultimaActualizacion.getTime()) / (1000 * 60 * 60 * 24)
      switch (filtroFecha) {
        case 'hoy': return diffDias < 1
        case 'semana': return diffDias < 7
        case 'mes': return diffDias < 30
        default: return true
      }
    })
  }

  const conversacionesFiltradas = filtrarPorFecha(
    filtroEtapa === 'todas' ? conversaciones : conversaciones.filter(c => c.etapa === filtroEtapa)
  )

  const obtenerConversacionesPorEtapa = (etapa: Etapa) => filtrarPorFecha(conversaciones.filter(c => c.etapa === etapa))

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) { setActiveId(null); return }

    const activaId = active.id as string
    const overId = over.id as string
    const conversacionActiva = conversaciones.find(c => c.id === activaId)
    if (!conversacionActiva) { setActiveId(null); return }

    let nuevaEtapa: Etapa | null = null
    const columna = COLUMNAS.find(c => c.id === overId)
    if (columna) nuevaEtapa = columna.id
    else {
      const convSobre = conversaciones.find(c => c.id === overId)
      if (convSobre) nuevaEtapa = convSobre.etapa
    }

    if (nuevaEtapa && nuevaEtapa !== conversacionActiva.etapa) {
      setConversaciones(prev => prev.map(c =>
        c.id === activaId ? { ...c, etapa: nuevaEtapa!, ultimaActualizacion: new Date() } : c
      ))
    }
    setActiveId(null)
  }

  const handleEnviarMensaje = (texto: string) => {
    if (!conversacionSeleccionada) return
    const nuevoMensaje: Mensaje = { id: uuidv4(), texto, esBot: true, timestamp: new Date() }
    setConversaciones(prev => prev.map(c =>
      c.id === conversacionSeleccionada.id
        ? { ...c, mensajes: [...c.mensajes, nuevoMensaje], ultimoMensaje: texto, ultimaActualizacion: new Date() }
        : c
    ))
    setConversacionSeleccionada(prev => prev ? { ...prev, mensajes: [...prev.mensajes, nuevoMensaje], ultimoMensaje: texto } : null)
  }

  const activeConversacion = activeId ? conversaciones.find(c => c.id === activeId) : null

  const tabsFiltro: { id: 'todas' | 'hoy' | 'semana' | 'mes'; label: string }[] = [
    { id: 'todas', label: 'Todas' },
    { id: 'hoy', label: 'Hoy' },
    { id: 'semana', label: 'Esta semana' },
    { id: 'mes', label: 'Este mes' },
  ]

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-slate-900">
        {/* Header con menú hamburguesa */}
        <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setMenuAbierto(!menuAbierto)} className="text-white text-2xl p-1">☰</button>
                <div>
                  <h1 className="text-xl font-bold text-white">MasterMix</h1>
                  <p className="text-slate-400 text-xs">Gestión de conversaciones</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setVistaActual('dashboard'); setMenuAbierto(false) }} className={`px-3 py-1 rounded text-sm ${vistaActual === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}>Dashboard</button>
                <button onClick={() => { setVistaActual('desarrollo'); setMenuAbierto(false) }} className={`px-3 py-1 rounded text-sm ${vistaActual === 'desarrollo' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}>Desarrollo</button>
              </div>
            </div>
          </div>
        </header>

        {/* Panel lateral */}
        {menuAbierto && (
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-800 z-50 border-r border-slate-700 pt-16">
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-slate-400 text-sm mb-2">Ver</h3>
                <button onClick={() => { setVistaActual('dashboard'); setMenuAbierto(false) }} className={`w-full text-left px-3 py-2 rounded ${vistaActual === 'dashboard' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}>📊 Dashboard</button>
                <button onClick={() => { setVistaActual('desarrollo'); setMenuAbierto(false) }} className={`w-full text-left px-3 py-2 rounded mt-1 ${vistaActual === 'desarrollo' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}>📋 Desarrollo</button>
              </div>
              <div>
                <h3 className="text-slate-400 text-sm mb-2">Filtrar por etapa</h3>
                <button onClick={() => setFiltroEtapa('todas')} className={`w-full text-left px-3 py-2 rounded ${filtroEtapa === 'todas' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}>Todas</button>
                {COLUMNAS.map(col => (
                  <button key={col.id} onClick={() => setFiltroEtapa(col.id)} className={`w-full text-left px-3 py-2 rounded mt-1 ${filtroEtapa === col.id ? 'bg-slate-700 text-white' : 'text-slate-300'}`}>{col.titulo}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        <main className="max-w-7xl mx-auto px-4 py-6">
          {vistaActual === 'dashboard' ? (
            <div className="space-y-6">
              {/* Métricas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {metricas.map((m, i) => <CardMetrica key={i} {...m} />)}
              </div>

              {/* Filtros por fecha */}
              <div className="flex gap-2 border-b border-slate-700 pb-2">
                {tabsFiltro.map(tab => (
                  <button key={tab.id} onClick={() => setFiltroFecha(tab.id)} className={`px-4 py-2 rounded-t-lg text-sm ${filtroFecha === tab.id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>{tab.label}</button>
                ))}
              </div>

              {/* Tabla conversaciones */}
              <div className="bg-slate-800 rounded-xl p-4 overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 px-3 text-slate-400 text-sm">Cliente</th>
                      <th className="text-left py-2 px-3 text-slate-400 text-sm">Etapa</th>
                      <th className="text-left py-2 px-3 text-slate-400 text-sm">Último Mensaje</th>
                      <th className="text-center py-2 px-3 text-slate-400 text-sm">Msgs</th>
                      <th className="text-center py-2 px-3 text-slate-400 text-sm">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conversacionesFiltradas.sort((a, b) => b.ultimaActualizacion.getTime() - a.ultimaActualizacion.getTime()).map(conv => {
                      const etapa = COLUMNAS.find(c => c.id === conv.etapa)
                      const colorEtapa = conv.etapa === 'nuevo' ? 'bg-blue-900 text-blue-300' :
                        conv.etapa === 'en_conversacion' ? 'bg-amber-900 text-amber-300' :
                        conv.etapa === 'cliente_potencial' ? 'bg-orange-900 text-orange-300' : 'bg-green-900 text-green-300'
                      return (
                        <tr key={conv.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-white text-sm">{conv.nombreCliente.charAt(0)}</div>
                              <div>
                                <p className="text-white font-medium">{conv.nombreCliente}</p>
                                <p className="text-slate-500 text-xs">{conv.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3"><span className={`px-2 py-1 rounded text-xs ${colorEtapa}`}>{etapa?.titulo}</span></td>
                          <td className="py-3 px-3 text-slate-300 text-sm truncate max-w-[200px]">{conv.ultimoMensaje}</td>
                          <td className="py-3 px-3 text-center text-slate-400">{conv.mensajes.length}</td>
                          <td className="py-3 px-3 text-center">
                            <button onClick={() => setConversacionSeleccionada(conv)} className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">Detalles</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex gap-4">
              {/* Kanban existente - izquierda */}
              <div className="flex gap-4 min-w-max">
                {COLUMNAS.map(columna => (
                  <ColumnaKanban key={columna.id} columna={columna} conversaciones={obtenerConversacionesPorEtapa(columna.id)} onSelectConversacion={setConversacionSeleccionada} />
                ))}
              </div>
              
              {/* Panel derecho - todas las conversaciones (NUEVO) */}
              <div className="w-80 flex-shrink-0 bg-slate-800/50 rounded-xl p-4 ml-4">
                <h3 className="text-white font-semibold mb-3">Todas las Conversaciones</h3>
                <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {conversaciones.sort((a, b) => b.ultimaActualizacion.getTime() - a.ultimaActualizacion.getTime()).map(conv => {
                    const etapa = COLUMNAS.find(c => c.id === conv.etapa)
                    const colorBorde = conv.etapa === 'nuevo' ? 'border-l-blue-500' :
                      conv.etapa === 'en_conversacion' ? 'border-l-amber-500' :
                      conv.etapa === 'cliente_potencial' ? 'border-l-orange-500' : 'border-l-green-500'
                    return (
                      <div 
                        key={conv.id} 
                        onClick={() => setConversacionSeleccionada(conv)}
                        className={`bg-slate-700 rounded-lg p-3 cursor-pointer hover:bg-slate-600 transition-colors border-l-4 ${colorBorde}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-white truncate flex-1">{conv.nombreCliente}</div>
                          <span className="text-xs bg-slate-600 px-2 py-1 rounded text-slate-300">
                            {conv.mensajes.length}
                          </span>
                        </div>
                        <div className="text-sm text-slate-400 truncate mt-1">{conv.ultimoMensaje}</div>
                        <div className="text-xs text-slate-500 mt-2">{etapa?.titulo}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </main>

        {conversacionSeleccionada && vistaActual === 'desarrollo' && (
          <ModalResumen 
            conversacion={conversacionSeleccionada} 
            onClose={() => setConversacionSeleccionada(null)} 
            onDescargar={() => handleDescargar(conversacionSeleccionada)} 
          />
        )}
        {conversacionSeleccionada && vistaActual === 'dashboard' && (
          <PanelDetalle conversacion={conversacionSeleccionada} onClose={() => setConversacionSeleccionada(null)} onEnviarMensaje={handleEnviarMensaje} />
        )}

        <DragOverlay>
          {activeConversacion && (
            <div className="bg-slate-700 p-3 rounded-lg shadow-xl border border-slate-500">
              <div className="text-white font-medium">{activeConversacion.nombreCliente}</div>
              <div className="text-slate-400 text-sm">{activeConversacion.ultimoMensaje}</div>
            </div>
          )}
        </DragOverlay>
      </div>
    </DndContext>
  )
}