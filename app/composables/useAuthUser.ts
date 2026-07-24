export const useAuthUser = () => {
  const { user, loggedIn, clear: clearSession, fetch: refreshSession } = useUserSession()
  
  const login = async (email: string, password: string) => {
    const { data, error } = await useFetch('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    
    if (error.value) {
      throw new Error(error.value.data?.message || 'خطا در ورود')
    }
    
    await refreshSession()
    
    return data.value
  }
  
  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clearSession()
    await navigateTo('/login')
  }
  
  return {
    user,
    isLoggedIn: loggedIn,
    login,
    logout
  }
}