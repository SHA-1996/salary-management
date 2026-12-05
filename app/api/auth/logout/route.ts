import { NextResponse } from "next/server";

import {
  getSession,
  deleteSession,
} from "../../../../lib/session";

import { recordLogout } from "../../../../lib/attendance";

export async function POST() {

  try {

    // Identify the logged-in user

    const session = await getSession();

    // Check whether the session is valid

    if (!session) {

      return NextResponse.json(
        {
          success: false,
          message: "No valid login session found.",
        },
        { status: 401 }
      );

    }

    // Display information for testing

    console.log("Logout User ID:", session.userId);
    console.log("Logout User Role:", session.role);

    // Record attendance logout only for employees

    if (session.role === "employee") {

      await recordLogout(session.userId);

    }

    // Delete authentication session

    await deleteSession();

    return NextResponse.json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {

    console.error("Logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete logout. Please try again.",
      },
      { status: 500 }
    );

  }

}