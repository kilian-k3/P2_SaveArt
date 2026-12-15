import InicioView from './views/InicioView.vue'
import TematicasView from './views/TematicasView.vue'
import LienzoView from './views/LienzoView.vue'
import GaleriaView from './views/GaleriaView.vue'
import ObrasView from './views/ObrasView.vue'
import MuroView from './views/MuroView.vue'

export default [
  { path: '/', name: 'inicio', component: InicioView, meta: { title: 'Inicio' } },
  { path: '/tematicas', name: 'tematicas', component: TematicasView, meta: { title: 'Temáticas', requiresAuth: true } },
  { path: '/lienzo/:tema', name: 'lienzo', component: LienzoView, meta: { title: 'Lienzo', requiresAuth: true } },
  { path: '/galeria', name: 'galeria', component: GaleriaView, meta: { title: 'Galería', requiresAuth: true } },
  { path: '/obras', name: 'obras', component: ObrasView, meta: { title: 'Mis obras', requiresAuth: true } },
  { path: '/muro', name: 'muro', component: MuroView, meta: { title: 'Muro del taller', requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]
