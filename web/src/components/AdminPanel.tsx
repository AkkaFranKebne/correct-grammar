"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

/*
Client Component, which cannot directly access the server-side resources.
Client Components need to make API calls to interact with the server and database.
This approach provides a clear separation of concerns and can be reused by other client components.
It allows for easier testing and mocking of the API

API route approach sis necessary for client-side components that need to interact with the server. It's particularly useful for:

1. Dynamic data fetching based on user interactions.
2. Operations that need to be performed after the initial page load.
3. Reusable API endpoints that might be called from multiple components or even external services.
*/

type User = {
  id: string;
  email: string;
  role: string;
};

export default function AdminPanel({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // The clicked Remove button unmounts with its row; focus goes to the list, so a
  // keyboard or screen reader user stays here instead of at the top of the page.
  const listRef = useRef<HTMLUListElement>(null);

  // The message stays until the next add or remove (both clear it first), so
  // it doesn't vanish while someone is still reading it.
  const showMessage = (msg: string) => {
    setMessage(msg);
  };

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    // Send a POST request to the /api/users endpoint with the new user's email in the request body.
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newUserEmail }),
      });
      if (response.ok) {
        const newUser = await response.json();
        setUsers([...users, newUser]);
        setNewUserEmail("");
        showMessage("User added successfully");
      } else {
        const data = await response.json();
        setError(data.message || "Error adding user");
      }
    } catch {
      setError("Couldn't add the user. Please try again.");
    }
  };

  const removeUser = async (userId: string) => {
    setError("");
    setMessage("");
    // Send a DELETE request to the /api/users/${userId} endpoint.
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setUsers(users.filter((user) => user.id !== userId));
        showMessage("User removed successfully");
        listRef.current?.focus();
      } else {
        const data = await response.json();
        setError(data.message || "Error removing user");
      }
    } catch {
      setError("Couldn't remove the user. Please try again.");
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
      <form onSubmit={addUser} className="mb-4">
        <Label
          htmlFor="newUserEmail"
          className="text-base"
        >
          Add User
        </Label>
        <div className="flex gap-2 mt-1">
          <Input
            id="newUserEmail"
            type="email"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            required
            className="grow"
            aria-describedby="add-user-description"
          />
          <span id="add-user-description" className="sr-only">
            Enter a valid email address for the new user
          </span>

          <Button type="submit">
            Add
          </Button>
        </div>
      </form>
      {message && (
        <Alert className="mb-4">
          <AlertDescription id="admin-success">{message}</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription id="admin-error">{error}</AlertDescription>
        </Alert>
      )}
      <ul ref={listRef} tabIndex={-1} className="space-y-2 outline-hidden" aria-label="Users">
        {users.map((user) => (
          <li
            key={user.id}
            className="flex justify-between items-center gap-2 p-2 bg-muted rounded-md"
          >
            <span className="min-w-0 break-all text-base">
              {user.email} ({user.role})
            </span>
            <Button
              onClick={() => removeUser(user.id)}
              variant="destructive"
              aria-label={`Remove ${user.email}`}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
