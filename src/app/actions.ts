"use server";

import { emailRegex, getResend, toAddress } from "@/lib/resend";
import visitor from "@/lib/visitor";
import posts from "@/lib/posts";
import postReads from "@/lib/postReads";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

export async function incrementVisitorCount() {
  const cookieList = await cookies();
  const visitedBefore = visitor.getVistedCookie(
    cookieList.get("visited")?.value,
  );
  if (!visitedBefore) {
    await visitor.updateVisitorCount();
    cookieList.set({
      name: "visited",
      value: "true",
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }
}

export async function getVisitorCount() {
  const count = await visitor.getVisitorCount();
  return count;
}

const READER_COOKIE = "reader_id";

const isValidPostSlug = (slug: unknown): slug is string =>
  typeof slug === "string" && posts.getPostSlugs().includes(slug);

export async function getPostReadStatus(slug: string) {
  if (!isValidPostSlug(slug)) return null;
  const cookieList = await cookies();
  return postReads.getStatus(slug, cookieList.get(READER_COOKIE)?.value);
}

export async function setPostRead(slug: string, read: boolean) {
  if (!isValidPostSlug(slug) || typeof read !== "boolean") return null;
  const cookieList = await cookies();
  let readerId = cookieList.get(READER_COOKIE)?.value;
  if (!readerId) {
    readerId = uuidv4();
    cookieList.set({
      name: READER_COOKIE,
      value: readerId,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365 * 5, // 5 years
    });
  }
  return postReads.setRead(slug, readerId, read);
}

export type Submission = {
  error: string;
  message: string;
  fields: {
    name: string;
    email: string;
    message: string;
  };
};

const isSubmission = (data: unknown): data is Submission => {
  return typeof data === "object" && !!data?.hasOwnProperty("fields");
};

export async function getSubmission() {
  const cookieList = await cookies();
  const cookie = JSON.parse(cookieList.get("contact")?.value ?? "{}");
  return isSubmission(cookie) ? cookie : null;
}

export async function sendEmail(initialState: unknown, data: FormData) {
  const cookieList = await cookies();
  const cookie = await getSubmission();
  const email = data.get("email") as string;
  const name = data.get("name") as string;
  const message = data.get("message") as string;
  const honeypot = data.get("email2");

  const response: Submission = {
    error: "",
    message: "",
    fields: {
      name,
      email,
      message,
    },
  };

  if (!!honeypot) {
    response.message = "Thanks...";
    return response;
  }

  if (!!cookie?.fields) {
    response.error = "You have submitted before";
    return cookie;
  }

  if (!message || !name || !email) {
    response.error = "Missing some fields there?";
    return response;
  }

  const isValidEmail = emailRegex?.test(email);
  if (!isValidEmail) {
    response.error = "That email is NOT valid.";
    return response;
  }

  try {
    await getResend().emails.send({
      from: "Contact Form <onboarding@resend.dev>",
      to: toAddress,
      replyTo: email,
      subject: `Contact Form Submission: ${name}`,
      text: `From: ${email}\n\n${message}`,
    });
  } catch {
    response.error =
      "Something went wrong. I'm not really sure what to tell you :/";
    return response;
  }

  const success = {
    ...response,
    message: "You did it! Thanks for reaching out.",
    error: "",
  };

  cookieList.set({
    name: "contact",
    value: JSON.stringify(success),
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });

  return success;
}
