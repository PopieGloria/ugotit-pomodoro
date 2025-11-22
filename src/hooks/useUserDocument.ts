import { useEffect, useState } from 'react'
import { subscribeToUserDocument } from '~/services/treeService'
import type { UserDocument } from '~/types'

export const useUserDocument = (userId: string) => {
  const [user, setUser] = useState<UserDocument | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToUserDocument(userId, (userData) => {
      setUser(userData)
    })

    return () => {
      unsubscribe?.()
    }
  }, [userId])

  return user
}
