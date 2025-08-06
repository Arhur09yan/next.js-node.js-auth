"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { User, Mail, Calendar, Settings } from "lucide-react"
import { ProfileSettings } from "./profile-settings"

interface DashboardContentProps {
  user: {
    id: string
    name: string
    email: string
    createdAt: string
  }
}

export function DashboardContent({ user: initialUser }: DashboardContentProps) {
  const [user, setUser] = useState(initialUser)
  const router = useRouter()

  const handleSignOut = () => {
    localStorage.removeItem("token")
    router.push("/")
  }

  const handleUserUpdate = (updatedUser: typeof user) => {
    setUser(updatedUser)
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-blue-600 text-white">{initials}</AvatarFallback>
              </Avatar>
              Welcome back, {user.name}!
            </CardTitle>
            <CardDescription>{"Here's your account information"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">Full Name</p>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">Email Address</p>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium">Member Since</p>
                <p className="text-sm text-gray-600">{new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks you can perform</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Settings className="h-4 w-4 mr-2" />
                    Account Settings
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <ProfileSettings user={user} onUserUpdate={handleUserUpdate} />
                </DialogContent>
              </Dialog>

              <Button variant="outline" className="w-full justify-start bg-transparent">
                Update Profile
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                Change Password
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest account activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm">Signed in</span>
                  <span className="text-xs text-gray-500">Just now</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm">Account created</span>
                  <span className="text-xs text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
