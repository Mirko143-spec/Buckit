"use client"

import { useState } from "react"
import { useAuthStore } from "@/store/useAuthStore"

interface AddBucketItemProps {
  itemId: string
  title: string
}

export default function AddBucketItem({ itemId, title }: AddBucketItemProps) {
  const { user } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [description, setDescription] = useState("")
  const [minPeople, setMinPeople] = useState(3)
  const [maxPeople, setMaxPeople] = useState("")
  const [gender, setGender] = useState("all")
  const [minAge, setMinAge] = useState(18)
  const [maxAge, setMaxAge] = useState("")
  const [timeframe, setTimeframe] = useState("")

  async function handleSubmit() {
    if (!user) {
      setError("You must be logged in")
      return
    }

    setLoading(true)
    setError(null)

    const response = await fetch("/api/bucket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemId,
        description: description || null,
        minPeople,
        maxPeople: maxPeople ? Number(maxPeople) : null,
        gender,
        minAge,
        maxAge: maxAge ? Number(maxAge) : null,
        timeframe: timeframe || null,
      }),
    })

    if (response.ok) {
      setAdded(true)
      setOpen(false)
    } else {
      const data = await response.json()
      setError(data.error ?? "Something went wrong")
    }

    setLoading(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="ml-2 px-3 py-1 rounded-full bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-50 transition cursor-pointer"
      >
        {added ? "✓" : "+"}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />

          {/* panel */}
          <div className="relative z-10 w-96 h-full bg-white shadow-xl flex flex-col p-6 gap-4 overflow-y-auto text-gray-900">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{title}</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">✕</button>
            </div>

            <label className="flex flex-col gap-1 text-sm">
              Description
              <input
                className="border rounded px-3 py-2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional"
              />
            </label>

            <div className="flex gap-4">
              <label className="flex flex-col gap-1 text-sm flex-1">
                Min people
                <input
                  type="number"
                  className="border rounded px-3 py-2"
                  value={minPeople}
                  onChange={(e) => setMinPeople(Number(e.target.value))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm flex-1">
                Max people
                <input
                  type="number"
                  className="border rounded px-3 py-2"
                  value={maxPeople}
                  onChange={(e) => setMaxPeople(e.target.value)}
                  placeholder="No limit"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-sm">
              Gender
              <select
                className="border rounded px-3 py-2"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="all">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </label>

            <div className="flex gap-4">
              <label className="flex flex-col gap-1 text-sm flex-1">
                Min age
                <input
                  type="number"
                  className="border rounded px-3 py-2"
                  value={minAge}
                  onChange={(e) => setMinAge(Number(e.target.value))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm flex-1">
                Max age
                <input
                  type="number"
                  className="border rounded px-3 py-2"
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                  placeholder="No limit"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-sm">
              Timeframe
              <input
                className="border rounded px-3 py-2"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="e.g. summer"
              />
            </label>

            {error && <span className="text-red-500 text-sm">{error}</span>}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-auto px-4 py-2 bg-blue-500 text-white rounded font-semibold hover:bg-blue-600 disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? "Adding..." : "Add to bucket"}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
