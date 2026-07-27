export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  
  const isPublicPage = to.path === '/login' || to.path === '/register'
  
  if (!loggedIn.value && !isPublicPage) {
    return navigateTo('/login')
  }
  
  if (loggedIn.value && isPublicPage) {
    return navigateTo('/')
  }
})