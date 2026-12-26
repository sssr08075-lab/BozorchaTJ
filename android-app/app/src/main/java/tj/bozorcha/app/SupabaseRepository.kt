package tj.bozorcha.app

import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.storage.Storage
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

object SupabaseRepository {
    private val client = createSupabaseClient(
        supabaseUrl = BuildConfig.SUPABASE_URL,
        supabaseKey = BuildConfig.SUPABASE_KEY
    ) {
        install(Auth)
        install(Postgrest)
        install(Storage)
    }

    suspend fun isAdmin(): Boolean {
        val uid = userId() ?: return false
        return client.from("admins").select {
            filter { eq("user_id", uid) }
        }.decodeList<AdminRow>().isNotEmpty()
    }

    suspend fun admins(): List<AdminRow> = client.from("admins").select().decodeList<AdminRow>()

    suspend fun revokeAdmin(userId: String) {
        client.from("admins").delete { filter { eq("user_id", userId) } }
    }

    suspend fun grantAdmin(userId: String) {
        client.from("admins").insert(AdminInsert(userId))
    }

    suspend fun setStoreStatus(storeId: String, status: String) {
        client.from("stores").update({ set("status", status) }) {
            filter { eq("id", storeId) }
        }
    }

    suspend fun products(): List<Product> =
        client.from("products").select().decodeList<Product>()

    suspend fun stores(): List<Store> =
        client.from("stores").select().decodeList<Store>()

    suspend fun signIn(email: String, password: String) {
        client.auth.signInWith(Email) {
            this.email = email
            this.password = password
        }
    }

    suspend fun signUp(email: String, password: String) {
        client.auth.signUpWith(Email) {
            this.email = email
            this.password = password
        }
    }

    suspend fun signOut() {
        client.auth.signOut()
    }

    fun userId(): String? = client.auth.currentUserOrNull()?.id

    fun authUserIdFlow(): Flow<String?> = client.auth.sessionStatus.map {
        client.auth.currentUserOrNull()?.id
    }

    suspend fun orders(): List<OrderRow> =
        client.from("orders").select().decodeList<OrderRow>()

    suspend fun createStore(ownerId: String, name: String, phone: String, whatsapp: String, address: String) {
        client.from("stores").insert(
            StoreInsert(ownerId, name, phone, whatsapp.ifBlank { null }, address.ifBlank { null })
        )
    }

    suspend fun createProduct(storeId: String, name: String, price: Double, category: String, description: String, photoUrl: String) {
        client.from("products").insert(
            ProductInsert(storeId, name, price, category, description, photoUrl.ifBlank { null })
        )
    }

    suspend fun createOrder(product: Product, store: Store, buyerId: String, quantity: Int) {
        client.from("orders").insert(
            OrderInsert(
                buyerId = buyerId,
                sellerId = store.ownerId,
                storeId = product.storeId,
                productId = product.id,
                productName = product.name,
                price = product.price,
                quantity = quantity
            )
        )
    }

    suspend fun messages(orderId: String): List<ChatMessage> =
        client.from("order_messages").select { filter { eq("order_id", orderId) } }.decodeList<ChatMessage>().sortedBy { it.createdAt ?: "" }

    suspend fun sendMessage(orderId: String, text: String) {
        val uid = userId() ?: error("Аввал ворид шавед")
        client.from("order_messages").insert(ChatInsert(orderId, uid, text.trim().take(2000)))
    }
}
