import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from '../store'
import { AdminShell } from './AdminShell'
import { StaffSignIn } from './StaffSignIn'
import {
  AdminOverview,
  DeliveryEligibility,
  FulfilmentDesk,
  OrderDetail,
  OrderQueue,
} from './AdminOperations'
import {
  CategoriesPage,
  CreateCategory,
  CreateProduct,
  EditProduct,
  ProductCatalog,
} from './AdminCatalog'
import {
  BusinessCustomers,
  CustomerDetail,
  EditSavedAddress,
  NotificationsPage,
  ReportsPage,
} from './AdminRelationshipsAndReports'
import './admin.css'

export function AdminPortal() {
  const { state } = useStore()

  if (!state.staffSignedIn) {
    return <StaffSignIn />
  }

  return (
    <AdminShell>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="orders" element={<OrderQueue />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="fulfilment" element={<FulfilmentDesk />} />
        <Route path="delivery-rules" element={<DeliveryEligibility />} />
        <Route path="products" element={<ProductCatalog />} />
        <Route path="products/new" element={<CreateProduct />} />
        <Route path="products/:id" element={<EditProduct />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="categories/new" element={<CreateCategory />} />
        <Route path="customers" element={<BusinessCustomers />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="customers/:id/address" element={<EditSavedAddress />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminShell>
  )
}
