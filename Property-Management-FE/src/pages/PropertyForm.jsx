"use client"

import { useState, useEffect } from "react"

const PropertyForm = ({ userId, fetchProperties, onCloseForm, editingProperty, setEditingProperty }) => {
  const [formData, setFormData] = useState({
    userId: userId,
    title: "",
    description: "",
    address: "",
    price: "",
  })
  const [imageFile, setImageFile] = useState(null)   // store file
  const [imagePreview, setImagePreview] = useState("") // preview file
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const BaseURL = "http://localhost:8080"

  // If editing, populate form with property data
  useEffect(() => {
    if (editingProperty) {
      setFormData({
        userId: editingProperty.userId,
        title: editingProperty.title || "",
        description: editingProperty.description || "",
        address: editingProperty.address || "",
        price: editingProperty.price || "",
      })
      setImagePreview(editingProperty.imagePath || "")
    }
  }, [editingProperty])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === "price" ? parseFloat(value) || "" : value,
    })
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const jwtToken = localStorage.getItem("jwtToken")

      // Build FormData
      const data = new FormData()
      data.append("userId", formData.userId)
      data.append("title", formData.title)
      data.append("description", formData.description)
      data.append("address", formData.address)
      data.append("price", formData.price)
      if (imageFile) {
        data.append("image", imageFile)
      }

      const endpoint = editingProperty
        ? `${BaseURL}/property/update/${editingProperty.id}`
        : `${BaseURL}/property/post`

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwtToken}`,
          // ❌ Don't set Content-Type, browser handles it for multipart
        },
        body: data,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || "Failed to save property")
      }

      await response.json()

      fetchProperties()
      if (!editingProperty) {
        setFormData({
          userId: userId,
          title: "",
          description: "",
          address: "",
          price: "",
        })
        setImageFile(null)
        setImagePreview("")
      } else {
        setEditingProperty(null)
      }

      onCloseForm()
    } catch (err) {
      setError(err.message || "There was an error saving your property")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h3 className="mb-4 text-2xl font-bold text-white">
        {editingProperty ? "Edit Property" : "Add New Property"}
      </h3>

      {error && (
        <div className="mb-4 rounded-lg bg-red-900/30 p-3 text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Title */}
          <div className="col-span-2 mb-4">
            <label className="mb-2 block text-sm font-medium text-white">
              Property Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-2.5 text-white"
              placeholder="Enter property title"
              required
            />
          </div>

          {/* Description */}
          <div className="col-span-2 mb-4">
            <label className="mb-2 block text-sm font-medium text-white">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="3"
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-2.5 text-white"
              placeholder="Describe your property"
              required
            ></textarea>
          </div>

          {/* Address */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-white">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-2.5 text-white"
              placeholder="Property address"
              required
            />
          </div>

          {/* Price */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-white">
              Price
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-2.5 text-white"
              placeholder="Property price"
              required
            />
          </div>

          {/* Image Upload */}
          <div className="col-span-2 mb-4">
            <label className="mb-2 block text-sm font-medium text-white">
              Upload Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 text-white"
            />
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="col-span-2 mb-4">
              <label className="mb-2 block text-sm font-medium text-white">
                Image Preview
              </label>
              <div className="h-48 w-full overflow-hidden rounded-lg border border-gray-700 bg-gray-900">
                <img
                  src={imagePreview}
                  alt="Property preview"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCloseForm}
            className="rounded-lg border border-gray-600 bg-transparent px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={`w-full rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-emerald-700 ${
              submitting ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {submitting
              ? editingProperty
                ? "Saving..."
                : "Adding..."
              : editingProperty
              ? "Save Changes"
              : "Add Property"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PropertyForm
