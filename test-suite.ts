import { connectDB, User, WalletRequest, Order } from "./server/db/mongodb";

async function runTests() {
  console.log("\n=======================================================");
  console.log("🚀 STARTING INSTABOOST END-TO-END INTEGRATION TEST SUITE");
  console.log("=======================================================\n");

  const API_URL = "http://localhost:3000/api";
  const uniqueId = Math.random().toString(36).substring(2, 8);
  const testUser = {
    name: `Test User ${uniqueId}`,
    email: `testuser-${uniqueId}@test.com`,
    password: "password123",
  };

  let userToken = "";
  let userId = "";
  let adminToken = "";
  let requestId = "";
  let orderId = "";

  // Helper for HTTP requests
  async function apiCall(endpoint: string, method: string, body?: any, token?: string) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text}`);
    }

    return response.json();
  }

  try {
    // -------------------------------------------------------------
    // Test 1: User Signup
    // -------------------------------------------------------------
    console.log("⏳ Test 1: Registering a new user...");
    const signupRes = await apiCall("/auth/signup", "POST", testUser);
    if (signupRes.user && signupRes.token) {
      userToken = signupRes.token;
      userId = signupRes.user.id;
      console.log(`✅ Success! User registered. ID: ${userId}, Email: ${testUser.email}`);
    } else {
      throw new Error("Invalid signup response structure");
    }

    // -------------------------------------------------------------
    // Test 2: User Login
    // -------------------------------------------------------------
    console.log("\n⏳ Test 2: Logging in with the new user credentials...");
    const loginRes = await apiCall("/auth/login", "POST", {
      email: testUser.email,
      password: testUser.password,
    });
    if (loginRes.token && loginRes.user) {
      console.log(`✅ Success! Login successful. Token obtained.`);
    } else {
      throw new Error("Invalid login response structure");
    }

    // -------------------------------------------------------------
    // Test 3: JWT Authentication & Profile check
    // -------------------------------------------------------------
    console.log("\n⏳ Test 3: Checking profile access using JWT token...");
    const profileRes = await apiCall("/users/profile", "GET", undefined, userToken);
    if (profileRes && profileRes.email === testUser.email) {
      console.log(`✅ Success! Authorized access confirmed for: ${profileRes.name}`);
      console.log(`💵 Current Wallet Balance: $${profileRes.walletBalance}`);
    } else {
      throw new Error("Profile verification failed");
    }

    // -------------------------------------------------------------
    // Test 4: Placing Order with 0 balance (expects failure)
    // -------------------------------------------------------------
    console.log("\n⏳ Test 4: Attempting to place an order with $0 balance...");
    try {
      await apiCall("/orders", "POST", {
        serviceId: "c9chqc1mqpamrngpa20", // Instagram Followers
        targetUsername: "test_username",
        targetLink: "https://instagram.com/test_username",
        quantity: 100,
      }, userToken);
      throw new Error("Expected order creation to fail due to insufficient balance, but it succeeded.");
    } catch (err: any) {
      if (err.message.includes("Insufficient")) {
        console.log(`✅ Success! Blocked as expected: "${err.message.trim()}"`);
      } else {
        throw err;
      }
    }

    // -------------------------------------------------------------
    // Test 5: Submit Add Funds (Wallet deposit request)
    // -------------------------------------------------------------
    const depositAmount = 50.00;
    const utr = `UTR${Math.floor(100000 + Math.random() * 900000)}`;
    console.log(`\n⏳ Test 5: Submitting wallet request for $${depositAmount} (UTR: ${utr})...`);
    const depositRes = await apiCall("/wallet/add-funds", "POST", {
      amount: depositAmount,
      utrNumber: utr,
      screenshot: "data:image/png;base64,mock-screenshot-base64-data",
    }, userToken);

    if (depositRes.request && depositRes.request.id) {
      requestId = depositRes.request.id;
      console.log(`✅ Success! Wallet deposit request created with ID: ${requestId}`);
    } else {
      throw new Error("Add funds request response is missing request object or ID");
    }

    // -------------------------------------------------------------
    // Test 6: Admin Login
    // -------------------------------------------------------------
    console.log("\n⏳ Test 6: Logging in as Administrator...");
    const adminLoginRes = await apiCall("/auth/login", "POST", {
      email: "venusha2112@gmail.com",
      password: "arx@f4f@2112",
    });
    if (adminLoginRes.token && adminLoginRes.user.role === "admin") {
      adminToken = adminLoginRes.token;
      console.log("✅ Success! Admin authentication successful.");
    } else {
      throw new Error("Admin login failed or user is not an admin");
    }

    // -------------------------------------------------------------
    // Test 7: Verify Pending Requests appear in Admin panel
    // -------------------------------------------------------------
    console.log("\n⏳ Test 7: Reviewing wallet requests list as Admin...");
    const pendingRequests = await apiCall("/admin/wallet-requests", "GET", undefined, adminToken);
    const foundRequest = pendingRequests.find((r: any) => r.id === requestId || r._id === requestId);
    if (foundRequest) {
      console.log(`✅ Success! Found pending deposit request for $${foundRequest.amount} in the Admin pool.`);
    } else {
      throw new Error("Could not find the submitted wallet request in the Admin list");
    }

    // -------------------------------------------------------------
    // Test 8: Approve Wallet deposit request as Admin
    // -------------------------------------------------------------
    console.log(`\n⏳ Test 8: Admin approving the wallet request: ${requestId}...`);
    const actionRes = await apiCall(`/admin/wallet-requests/${requestId}/action`, "POST", {
      action: "approve",
    }, adminToken);
    if (actionRes.success) {
      console.log(`✅ Success! Admin action response: "${actionRes.message}"`);
    } else {
      throw new Error("Failed to approve wallet request");
    }

    // -------------------------------------------------------------
    // Test 9: Verify User's balance has updated successfully
    // -------------------------------------------------------------
    console.log("\n⏳ Test 9: Re-checking User's profile for updated balance...");
    const updatedProfile = await apiCall("/users/profile", "GET", undefined, userToken);
    if (updatedProfile && updatedProfile.walletBalance === depositAmount) {
      console.log(`✅ Success! Balance successfully credited. Current Balance: $${updatedProfile.walletBalance}`);
    } else {
      throw new Error(`Balance mismatch. Expected $${depositAmount}, got ${updatedProfile ? updatedProfile.walletBalance : 'undefined'}`);
    }

    // -------------------------------------------------------------
    // Test 10: Place Order with newly credited balance
    // -------------------------------------------------------------
    console.log("\n⏳ Test 10: Placing a live order using credited balance...");
    const orderRes = await apiCall("/orders", "POST", {
      serviceId: "c9chqc1mqpamrngpa20", // Instagram Followers [High Quality] - $5.99 per 1000. Qty 1000 = $5.99
      targetUsername: "instaboost_official",
      targetLink: "https://instagram.com/instaboost_official",
      quantity: 1000,
    }, userToken);

    if (orderRes.order && orderRes.order.id) {
      orderId = orderRes.order.id;
      console.log(`✅ Success! Order placed successfully. Order ID: ${orderId}`);
      console.log(`💵 Deducted Charge: $${orderRes.order.charge}`);
      console.log(`💵 Remaining Balance: $${orderRes.order.remainingBalance}`);
    } else {
      throw new Error("Failed to place order or invalid response structure");
    }

    // -------------------------------------------------------------
    // Test 11: Admin Order Management (Refund/Cancel Order)
    // -------------------------------------------------------------
    console.log(`\n⏳ Test 11: Admin cancelling/refunding the order: ${orderId}...`);
    const cancelRes = await apiCall(`/admin/orders/${orderId}/status`, "PUT", {
      status: "cancelled",
    }, adminToken);

    if (cancelRes.success) {
      console.log(`✅ Success! Order status set to cancelled. Response: "${cancelRes.message}"`);
    } else {
      throw new Error("Failed to cancel/refund order");
    }

    // -------------------------------------------------------------
    // Test 12: Verify Refund has credited back to User's wallet
    // -------------------------------------------------------------
    console.log("\n⏳ Test 12: Verifying full refund has credited back to User's wallet...");
    const refundedProfile = await apiCall("/users/profile", "GET", undefined, userToken);
    if (refundedProfile && refundedProfile.walletBalance === depositAmount) {
      console.log(`✅ Success! Balance fully restored to original deposit of $${depositAmount}`);
    } else {
      throw new Error(`Refund failed or mismatch. Expected $${depositAmount}, got ${refundedProfile ? refundedProfile.walletBalance : 'undefined'}`);
    }

    console.log("\n=======================================================");
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! APPLICATION IS 100% OPERATIONAL");
    console.log("=======================================================\n");

  } catch (error: any) {
    console.error("\n❌ TEST FAILURE DETECTED:");
    console.error(error.message);
    process.exit(1);
  }
}

runTests();
