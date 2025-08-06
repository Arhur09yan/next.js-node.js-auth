// Simple API testing script
import fetch from "node-fetch"

const API_BASE = "http://localhost:3001/api"

async function testAPI() {
  console.log("🧪 Testing Node.js Auth API\n")

  try {
    // Test health endpoint
    console.log("1. Testing health endpoint...")
    const healthResponse = await fetch(`${API_BASE}/health`)
    const healthData = await healthResponse.json()
    console.log("✅ Health check:", healthData)

    // Test signup
    console.log("\n2. Testing user signup...")
    const signupResponse = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        password: "testpassword123",
      }),
    })

    if (signupResponse.ok) {
      const signupData = await signupResponse.json()
      console.log("✅ Signup successful:", signupData.message)

      const token = signupData.token

      // Test profile endpoint
      console.log("\n3. Testing profile endpoint...")
      const profileResponse = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        console.log("✅ Profile data:", profileData.user)
      } else {
        console.log("❌ Profile test failed")
      }

      // Test signin
      console.log("\n4. Testing user signin...")
      const signinResponse = await fetch(`${API_BASE}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "test@example.com",
          password: "testpassword123",
        }),
      })

      if (signinResponse.ok) {
        const signinData = await signinResponse.json()
        console.log("✅ Signin successful:", signinData.message)
      } else {
        console.log("❌ Signin test failed")
      }
    } else {
      const errorData = await signupResponse.json()
      console.log("ℹ️ Signup response:", errorData.error)
    }

    console.log("\n🎉 API testing completed!")
  } catch (error) {
    console.error("❌ Test failed:", error.message)
    console.log("\n💡 Make sure the server is running: npm run dev")
  }
}

// Run tests
testAPI()
