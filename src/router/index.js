import HomeView from '../views/HomeView.vue'
import ArchiveView from '../views/ArchiveView.vue'
import PostDetailView from '../views/PostDetailView.vue'
import ContactView from '../views/ContactView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// 只匯出路由定義,不在這裡建立 router 實例——vite-ssg 的 ViteSSG() 進入點
// 需要自己依 client/SSR 情境決定要用 createWebHistory 還是 createMemoryHistory,
// 所以由它接手 createRouter()。
export const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/posts',
    name: 'archive',
    component: ArchiveView,
  },
  {
    path: '/posts/:slug',
    name: 'post-detail',
    component: PostDetailView,
  },
  {
    path: '/contact',
    name: 'contact',
    component: ContactView,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
  },
]
