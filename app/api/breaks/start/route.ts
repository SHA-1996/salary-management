import { NextResponse } from "next/server";

import { getSession } from "../../../../lib/session";

import {
  startBreak,
  BreakError,
} from "../../../../lib/breaks";


export async function POST() {

  try {

    // Retrieve the current user session

    const session = await getSession();


    // Check whether the user is logged in

    if (!session) {

      return NextResponse.json(
        {
          success: false,
          message: "Please log in first.",
        },
        { status: 401 }
      );

    }


    // Allow employees only

    if (session.role !== "employee") {

      return NextResponse.json(
        {
          success: false,
          message: "Access denied.",
        },
        { status: 403 }
      );

    }


    // Start the employee break

    const result = await startBreak(
      session.userId
    );


    return NextResponse.json(result);


  } catch (error) {


    // Handle break management errors

    if (error instanceof BreakError) {

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 }
      );

    }


    // Handle unexpected server errors

    console.error("Start break error:", error);


    return NextResponse.json(
      {
        success: false,
        message: "Unable to start break.",
      },
      { status: 500 }
    );

  }

}