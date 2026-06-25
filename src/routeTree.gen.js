import { Route as rootRouteImport } from "./routes/__root";
import { Route as WishlistRouteImport } from "./routes/wishlist";
import { Route as ShopRouteImport } from "./routes/shop";
import { Route as RegisterRouteImport } from "./routes/register";
import { Route as QuickFindRouteImport } from "./routes/quick-find";
import { Route as PagesRouteImport } from "./routes/pages";
import { Route as OrdersRouteImport } from "./routes/orders";
import { Route as LoginRouteImport } from "./routes/login";
import { Route as CategoriesRouteImport } from "./routes/categories";
import { Route as CartRouteImport } from "./routes/cart";
import { Route as AdminRouteImport } from "./routes/admin";
import { Route as IndexRouteImport } from "./routes/index";
import { Route as AdminIndexRouteImport } from "./routes/admin.index";
import { Route as ProductIdRouteImport } from "./routes/product.$id";
import { Route as AdminShippingRouteImport } from "./routes/admin.shipping";
import { Route as AdminProductsRouteImport } from "./routes/admin.products";
import { Route as AdminOrdersRouteImport } from "./routes/admin.orders";
import { Route as AdminCategoriesRouteImport } from "./routes/admin.categories";
import { Route as AdminCustomersRouteImport } from "./routes/admin.customers";

const WishlistRoute = WishlistRouteImport.update({
  id: "/wishlist",
  path: "/wishlist",
  getParentRoute: () => rootRouteImport,
});
const ShopRoute = ShopRouteImport.update({
  id: "/shop",
  path: "/shop",
  getParentRoute: () => rootRouteImport,
});
const RegisterRoute = RegisterRouteImport.update({
  id: "/register",
  path: "/register",
  getParentRoute: () => rootRouteImport,
});
const QuickFindRoute = QuickFindRouteImport.update({
  id: "/quick-find",
  path: "/quick-find",
  getParentRoute: () => rootRouteImport,
});
const PagesRoute = PagesRouteImport.update({
  id: "/pages",
  path: "/pages",
  getParentRoute: () => rootRouteImport,
});
const OrdersRoute = OrdersRouteImport.update({
  id: "/orders",
  path: "/orders",
  getParentRoute: () => rootRouteImport,
});
const LoginRoute = LoginRouteImport.update({
  id: "/login",
  path: "/login",
  getParentRoute: () => rootRouteImport,
});
const CategoriesRoute = CategoriesRouteImport.update({
  id: "/categories",
  path: "/categories",
  getParentRoute: () => rootRouteImport,
});
const CartRoute = CartRouteImport.update({
  id: "/cart",
  path: "/cart",
  getParentRoute: () => rootRouteImport,
});
const AdminRoute = AdminRouteImport.update({
  id: "/admin",
  path: "/admin",
  getParentRoute: () => rootRouteImport,
});
const IndexRoute = IndexRouteImport.update({
  id: "/",
  path: "/",
  getParentRoute: () => rootRouteImport,
});
const AdminIndexRoute = AdminIndexRouteImport.update({
  id: "/",
  path: "/",
  getParentRoute: () => AdminRoute,
});
const ProductIdRoute = ProductIdRouteImport.update({
  id: "/product/$id",
  path: "/product/$id",
  getParentRoute: () => rootRouteImport,
});
const AdminShippingRoute = AdminShippingRouteImport.update({
  id: "/shipping",
  path: "/shipping",
  getParentRoute: () => AdminRoute,
});
const AdminProductsRoute = AdminProductsRouteImport.update({
  id: "/products",
  path: "/products",
  getParentRoute: () => AdminRoute,
});
const AdminOrdersRoute = AdminOrdersRouteImport.update({
  id: "/orders",
  path: "/orders",
  getParentRoute: () => AdminRoute,
});
const AdminCategoriesRoute = AdminCategoriesRouteImport.update({
  id: "/categories",
  path: "/categories",
  getParentRoute: () => AdminRoute,
});
const AdminCustomersRoute = AdminCustomersRouteImport.update({
  id: "/customers",
  path: "/customers",
  getParentRoute: () => AdminRoute,
});
const AdminRouteChildren = {
  AdminOrdersRoute,
  AdminProductsRoute,
  AdminShippingRoute,
  AdminCategoriesRoute,
  AdminCustomersRoute,
  AdminIndexRoute,
};
const AdminRouteWithChildren = AdminRoute._addFileChildren(AdminRouteChildren);
const rootRouteChildren = {
  IndexRoute,
  AdminRoute: AdminRouteWithChildren,
  CartRoute,
  CategoriesRoute,
  LoginRoute,
  OrdersRoute,
  PagesRoute,
  QuickFindRoute,
  RegisterRoute,
  ShopRoute,
  WishlistRoute,
  ProductIdRoute,
};
const routeTree = rootRouteImport._addFileChildren(rootRouteChildren)._addFileTypes();
export { routeTree };
