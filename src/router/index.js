import Vue from 'vue'
import VueRouter from 'vue-router'
import Home from '@/views/Home/Home.vue'
import Cars from '@/views/MySpace/Car/Cars.vue'
import CarsHome from '@/views/MySpace/Car/CarsHome.vue'
import Records from '@/views/Records/Records.vue'
import RecordDetail from '@/views/Records/RecordDetail.vue'
import MySpace from '@/views/MySpace/MySpace.vue'
import Digital from '@/views/MySpace/Digital/Digital.vue'
import Photography from '@/views/MySpace/Photography/Photography.vue'
import CarDetail from '@/views/MySpace/Car/CarDetail.vue'
import SpecialCarDetail from '@/views/MySpace/Car/SpecialCarDetail.vue'
import CarBasics from '@/views/MySpace/Car/CarBasics.vue'
import CarBasicsDetail from '@/views/MySpace/Car/CarBasicsDetail.vue'
import BrandList from '@/views/MySpace/Car/BrandList.vue'
import BrandDetail from '@/views/MySpace/Car/BrandDetail.vue'
import CarDocs from '@/views/MySpace/Car/CarDocs.vue'
import Learning from '@/views/Learning/Learning.vue'
import LearningOverview from '@/views/Learning/LearningOverview.vue'
import IeltsLearning from '@/views/Learning/IeltsLearning.vue'
import FinanceLearning from '@/views/Learning/FinanceLearning.vue'
import Settings from '@/views/Settings/Settings.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/mySpace',
    name: 'MySpace',
    component: MySpace
  },
  { path: '/mySpace/cars-home', name: 'CarsHome', component: CarsHome },
  { path: '/mySpace/cars', name: 'CarsModels', component: Cars },
  { path: '/mySpace/cars/:id', name: 'CarDetail', component: CarDetail },
  { path: '/mySpace/cars/:id/special', name: 'SpecialCarDetail', component: SpecialCarDetail },
  {
    path: '/mySpace/finance',
    name: 'PersonalFinance',
    component: () => import(/* webpackChunkName: "personal-finance" */ '@/views/MySpace/Finance/Finance.vue')
  },
  { path: '/mySpace/digital', name: 'Digital', component: Digital },
  { path: '/mySpace/photography', name: 'Photography', component: Photography },
  { path: '/mySpace/car-basics', name: 'CarBasics', component: CarBasics },
  { path: '/mySpace/car-basics/:id', name: 'CarBasicsDetail', component: CarBasicsDetail },
  { path: '/mySpace/brands', name: 'BrandList', component: BrandList },
  { path: '/mySpace/brands/:name', name: 'BrandDetail', component: BrandDetail },
  { path: '/mySpace/car-docs', name: 'CarDocs', component: CarDocs },
  {
    path: '/records',
    name: 'Records',
    component: Records
  },
  {
    path: '/records/:id',
    name: 'RecordDetail',
    component: RecordDetail
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  },
  {
    path: '/learning',
    component: Learning,
    children: [
      { path: '', name: 'LearningOverview', component: LearningOverview },
      { path: 'ielts', name: 'IeltsLearning', component: IeltsLearning },
      { path: 'finance', name: 'FinanceLearning', component: FinanceLearning }
    ]
  }
]

const router = new VueRouter({
  mode: 'hash', // history 模式会导致 github pages 刷新 404，所以使用 hash 模式
  routes
})

export default router
