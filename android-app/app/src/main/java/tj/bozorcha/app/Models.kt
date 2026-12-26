package tj.bozorcha.app

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Product(
    val id: String,
    @SerialName("store_id") val storeId: String,
    val name: String,
    val price: Double,
    @SerialName("photo_url") val photoUrl: String? = null,
    val category: String? = null,
    val description: String? = null,
    val lat: Double? = null,
    val lng: Double? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class Store(
    val id: String,
    @SerialName("owner_id") val ownerId: String,
    val name: String,
    val phone: String? = null,
    val whatsapp: String? = null,
    val telegram: String? = null,
    val instagram: String? = null,
    val tiktok: String? = null,
    val facebook: String? = null,
    val address: String? = null,
    val lat: Double? = null,
    val lng: Double? = null,
    val status: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class OrderRow(
    val id: String,
    @SerialName("buyer_id") val buyerId: String,
    @SerialName("seller_id") val sellerId: String,
    @SerialName("store_id") val storeId: String,
    @SerialName("product_id") val productId: String,
    @SerialName("product_name") val productName: String,
    val price: Double,
    val quantity: Int,
    val status: String,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class StoreInsert(
    @SerialName("owner_id") val ownerId: String,
    val name: String,
    val phone: String,
    val whatsapp: String? = null,
    val address: String? = null
)

@Serializable
data class ProductInsert(
    @SerialName("store_id") val storeId: String,
    val name: String,
    val price: Double,
    val category: String,
    val description: String,
    @SerialName("photo_url") val photoUrl: String? = null
)

@Serializable
data class OrderInsert(
    @SerialName("buyer_id") val buyerId: String,
    @SerialName("seller_id") val sellerId: String,
    @SerialName("store_id") val storeId: String,
    @SerialName("product_id") val productId: String,
    @SerialName("product_name") val productName: String,
    val price: Double,
    val quantity: Int,
    val status: String = "new"
)


@Serializable
data class AdminRow(
    @SerialName("user_id") val userId: String
)

@Serializable
data class AdminInsert(
    @SerialName("user_id") val userId: String
)

@Serializable
data class ChatMessage(
    @SerialName("sender_id") val senderId: String,
    val message: String,
    @SerialName("created_at") val createdAt: String? = null
)
@Serializable
data class ChatInsert(
    @SerialName("order_id") val orderId: String,
    @SerialName("sender_id") val senderId: String,
    val message: String
)
