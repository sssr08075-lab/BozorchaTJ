package tj.bozorcha.app

import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Category
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { BozorchaTheme { BozorchaApp() } }
    }
}

private enum class MainTab(val title: String) {
    HOME("Асосӣ"), CATALOG("Каталог"), SELL("Фурӯш"), ORDERS("Фармоиш"), ACCOUNT("Ҳисоб"), ADMIN("Админ")
}

private val categories = listOf(
    "Ҳама" to "✦", "Мошин ва нақлиёт" to "🚘", "Электроника" to "⌁",
    "Либос" to "◇", "Мебел" to "▤", "Хона ва боғ" to "⌂",
    "Сохтмон" to "⚒", "Зебоӣ ва саломатӣ" to "✧", "Варзиш" to "◎",
    "Кӯдакон" to "♡", "Маҳсулоти хӯрока" to "◈", "Хизматрасонӣ" to "＋", "Дигар" to "⋯"
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BozorchaApp() {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var tab by remember { mutableStateOf(MainTab.HOME) }
    var products by remember { mutableStateOf<List<Product>>(emptyList()) }
    var stores by remember { mutableStateOf<List<Store>>(emptyList()) }
    var orders by remember { mutableStateOf<List<OrderRow>>(emptyList()) }
    var selected by remember { mutableStateOf<Product?>(null) }
    var search by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Ҳама") }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    var isAdmin by remember { mutableStateOf(false) }
    val authUserIdFlow = remember { SupabaseRepository.authUserIdFlow() }
    val userId by authUserIdFlow.collectAsState(initial = SupabaseRepository.userId())
    val isOwnerAdmin = userId == "c7825b44-4bc8-40ba-a05f-ab5fd76e447d"

    suspend fun refresh() {
        loading = true
        error = null
        try {
            products = SupabaseRepository.products().sortedByDescending { it.createdAt ?: "" }
            stores = SupabaseRepository.stores()
            if (SupabaseRepository.userId() != null) {
                orders = SupabaseRepository.orders()
                isAdmin = SupabaseRepository.isAdmin()
            } else isAdmin = false
        } catch (e: Exception) {
            error = e.message ?: "Пайвастшавӣ ба сервер нашуд"
        } finally { loading = false }
    }

    LaunchedEffect(Unit) { refresh() }

    val visibleProducts = products.filter { p ->
        val storeName = stores.firstOrNull { it.id == p.storeId }?.name.orEmpty()
        val textMatch = listOf(p.name, p.description.orEmpty(), p.category.orEmpty(), storeName).any {
            it.contains(search, ignoreCase = true)
        }
        textMatch && (category == "Ҳама" || p.category == category)
    }

    var assistantOpen by remember { mutableStateOf(false) }
    Scaffold(
        floatingActionButton = {
            if (tab == MainTab.HOME || tab == MainTab.CATALOG) FloatingActionButton(onClick = { assistantOpen = true }, containerColor = Gold) { Text("AI", color = Ink, fontWeight = FontWeight.Bold) }
        },
        containerColor = Canvas,
        bottomBar = {
            NavigationBar(containerColor = CardWhite, tonalElevation = 8.dp) {
                (if (isAdmin) MainTab.entries else MainTab.entries.filter { it != MainTab.ADMIN }).forEach { item ->
                    val icon = when (item) {
                        MainTab.HOME -> Icons.Filled.Home
                        MainTab.CATALOG -> Icons.Filled.Category
                        MainTab.SELL -> Icons.Filled.AddCircle
                        MainTab.ORDERS -> Icons.Filled.ShoppingBag
                        MainTab.ACCOUNT -> Icons.Filled.Person
                        MainTab.ADMIN -> Icons.Filled.Lock
                    }
                    NavigationBarItem(
                        selected = tab == item,
                        onClick = { tab = item },
                        icon = { Icon(icon, contentDescription = item.title) },
                        label = { Text(item.title, fontSize = 10.sp, fontWeight = FontWeight.SemiBold) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = Gold, selectedTextColor = Ink,
                            indicatorColor = Color(0xFFF0E7D5),
                            unselectedIconColor = Muted, unselectedTextColor = Muted
                        )
                    )
                }
            }
        }
    ) { padding ->
        when (tab) {
            MainTab.HOME, MainTab.CATALOG -> MarketScreen(
                modifier = Modifier.padding(padding), isHome = tab == MainTab.HOME,
                products = visibleProducts, loading = loading, error = error,
                search = search, onSearch = { search = it },
                category = category, onCategory = { category = it },
                onProduct = { selected = it }, onRetry = { scope.launch { refresh() } },
                onSell = { tab = MainTab.SELL }
            )
            MainTab.SELL -> SellerScreen(
                modifier = Modifier.padding(padding), userId = userId,
                onRefresh = { scope.launch { refresh() } }, busy = busy, setBusy = { busy = it }
            )
            MainTab.ORDERS -> OrdersScreen(
                modifier = Modifier.padding(padding), orders = orders, userId = userId,
                onRefresh = { scope.launch { refresh() } }
            )
            MainTab.ADMIN -> if (isAdmin) AdminScreen(
                modifier = Modifier.padding(padding), stores = stores, isOwner = isOwnerAdmin,
                onRefresh = { scope.launch { refresh() } }
            ) else LaunchedEffect(Unit) { tab = MainTab.HOME }
            MainTab.ACCOUNT -> AccountScreen(
                modifier = Modifier.padding(padding), userId = userId, busy = busy,
                setBusy = { busy = it }, onAuth = { scope.launch { refresh() } }
            )
        }
    }

    if (assistantOpen) AssistantDialog(products, { assistantOpen = false }) { selected = it; assistantOpen = false }

    selected?.let { product ->
        val store = stores.firstOrNull { it.id == product.storeId }
        ModalBottomSheet(
            onDismissRequest = { selected = null }, containerColor = Canvas,
            dragHandle = { BottomSheetDefaults.DragHandle(color = Gold) }
        ) {
            ProductDetail(
                product = product, store = store,
                onOrder = {
                    val buyer = SupabaseRepository.userId()
                    if (buyer == null) {
                        Toast.makeText(context, "Барои фармоиш аввал ворид шавед.", Toast.LENGTH_LONG).show()
                        selected = null
                        tab = MainTab.ACCOUNT
                    } else if (store == null) {
                        Toast.makeText(context, "Маълумоти мағоза ёфт нашуд.", Toast.LENGTH_LONG).show()
                    } else {
                        scope.launch {
                            runCatching { SupabaseRepository.createOrder(product, store, buyer, 1) }
                                .onSuccess {
                                    Toast.makeText(context, "Фармоиш қабул шуд!", Toast.LENGTH_LONG).show()
                                    selected = null
                                    refresh()
                                    tab = MainTab.ORDERS
                                }
                                .onFailure { Toast.makeText(context, it.message ?: "Фармоиш сабт нашуд.", Toast.LENGTH_LONG).show() }
                        }
                    }
                },
                onContact = { url ->
                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
                        .onFailure { Toast.makeText(context, "Барнома барои ин пайванд ёфт нашуд.", Toast.LENGTH_SHORT).show() }
                }
            )
        }
    }
}

@Composable
private fun MarketScreen(
    modifier: Modifier, isHome: Boolean, products: List<Product>, loading: Boolean,
    error: String?, search: String, onSearch: (String) -> Unit,
    category: String, onCategory: (String) -> Unit, onProduct: (Product) -> Unit,
    onRetry: () -> Unit, onSell: () -> Unit
) {
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Column {
                    Text("BOZORCHA", fontSize = 23.sp, fontWeight = FontWeight.Black, letterSpacing = 1.2.sp, color = Ink)
                    Text("БОЗОРИ ОНЛАЙНИ ТОҶИКИСТОН", fontSize = 8.sp, letterSpacing = 1.5.sp, color = Muted)
                }
                Box(Modifier.size(42.dp).clip(RoundedCornerShape(14.dp)).background(Ink), contentAlignment = Alignment.Center) {
                    Text("B.", color = Gold, fontWeight = FontWeight.Black, fontSize = 23.sp)
                }
            }
        }
        item {
            OutlinedTextField(
                value = search, onValueChange = onSearch, modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("Мол ё мағозаро ҷустуҷӯ кунед…", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Filled.Search, null, tint = Gold) },
                singleLine = true, shape = RoundedCornerShape(15.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Gold, unfocusedBorderColor = Border,
                    focusedContainerColor = CardWhite, unfocusedContainerColor = CardWhite
                )
            )
        }
        if (isHome) {
            item {
                Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Ink).padding(22.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("БОЗОРИ НАВ • BOZORCHA", color = Gold, fontSize = 10.sp, letterSpacing = 1.8.sp, fontWeight = FontWeight.Bold)
                        Text("Интихоби хуб.\nХариди осон.", color = Color.White, fontSize = 29.sp, lineHeight = 34.sp, fontWeight = FontWeight.Bold)
                        Text("Молҳои мағозаҳои маҳаллӣ дар як платформа.", color = Color(0xFFD0CCC4), fontSize = 12.sp)
                        Button(
                            onClick = onSell, colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Ink),
                            shape = RoundedCornerShape(11.dp), contentPadding = PaddingValues(horizontal = 17.dp, vertical = 11.dp)
                        ) { Text("Эълон гузоштан  +", fontWeight = FontWeight.Bold) }
                    }
                }
            }
            item {
                SectionTitle("Категорияҳо", "БАХШҲО")
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    categories.chunked(3).forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            row.forEach { (name, symbol) ->
                                val active = category == name
                                Surface(
                                    modifier = Modifier.weight(1f).clickable { onCategory(name) },
                                    shape = RoundedCornerShape(13.dp), color = if (active) Ink else CardWhite,
                                    border = if (active) null else BorderStroke(1.dp, Border)
                                ) {
                                    Column(Modifier.padding(vertical = 12.dp, horizontal = 7.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(symbol, color = Gold, fontSize = 19.sp)
                                        Spacer(Modifier.height(4.dp))
                                        Text(name, color = if (active) Color.White else Ink, fontSize = 9.sp, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                            }
                            repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
            }
            item { SectionTitle("Молҳои нав", "ПЕШНИҲОДҲО") }
        } else {
            item { SectionTitle("Каталоги маҳсулот", "ҲАМАИ ЭЪЛОНҲО") }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp), modifier = Modifier.fillMaxWidth()) {
                items(categories) { (name, _) ->
                    FilterChip(
                        selected = category == name, onClick = { onCategory(name) },
                        label = { Text(name, fontSize = 10.sp) },
                        colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Ink, selectedLabelColor = Gold)
                    )
                }
            }
            }
        }
        if (loading) item { LoadingPanel() }
        if (error != null) item {
            Surface(color = CardWhite, shape = RoundedCornerShape(15.dp)) {
                Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Каталог боргирӣ нашуд", fontWeight = FontWeight.Bold)
                    Text(error, color = Muted, fontSize = 12.sp)
                    OutlinedButton(onClick = onRetry) { Text("Аз нав санҷидан") }
                }
            }
        }
        if (!loading && error == null && products.isEmpty()) {
            item { EmptyPanel("Ҳоло маҳсулот нест", "Баъдтар боз санҷед ё аввалин эълонро гузоред.") }
        }
        items(products.chunked(2)) { pair ->
            Row(horizontalArrangement = Arrangement.spacedBy(11.dp), modifier = Modifier.fillMaxWidth()) {
                pair.forEach { product -> ProductCard(product, Modifier.weight(1f), onProduct) }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        item { Text("BOZORCHA  •  Хариду фурӯш дар Тоҷикистон", color = Muted, fontSize = 10.sp, modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp)) }
    }
}

@Composable
private fun ProductCard(product: Product, modifier: Modifier, onClick: (Product) -> Unit) {
    Surface(
        modifier = modifier.clickable { onClick(product) }, shape = RoundedCornerShape(17.dp),
        color = CardWhite, border = BorderStroke(1.dp, Border), shadowElevation = 1.dp
    ) {
        Column {
            if (!product.photoUrl.isNullOrBlank()) {
                AsyncImage(
                    model = product.photoUrl, contentDescription = product.name,
                    modifier = Modifier.fillMaxWidth().height(142.dp), contentScale = ContentScale.Crop
                )
            } else {
                Box(Modifier.fillMaxWidth().height(142.dp).background(Color(0xFFEAE6DE)), contentAlignment = Alignment.Center) {
                    Text("BOZORCHA", color = Gold, fontWeight = FontWeight.Black, letterSpacing = 2.sp)
                }
            }
            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(product.category ?: "Дигар", color = Muted, fontSize = 9.sp)
                Text(product.name, color = Ink, fontWeight = FontWeight.SemiBold, fontSize = 12.sp, maxLines = 2, minLines = 2, overflow = TextOverflow.Ellipsis)
                Text("${product.price.toLong()} сомонӣ", color = Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}

@Composable
private fun ProductDetail(product: Product, store: Store?, onOrder: () -> Unit, onContact: (String) -> Unit) {
    Column(Modifier.fillMaxWidth().verticalScroll(androidx.compose.foundation.rememberScrollState()).padding(horizontal = 18.dp).padding(bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(13.dp)) {
        if (!product.photoUrl.isNullOrBlank()) {
            AsyncImage(product.photoUrl, product.name, Modifier.fillMaxWidth().height(230.dp).clip(RoundedCornerShape(18.dp)), contentScale = ContentScale.Crop)
        } else {
            Box(Modifier.fillMaxWidth().height(180.dp).clip(RoundedCornerShape(18.dp)).background(Color(0xFFEAE6DE)), contentAlignment = Alignment.Center) {
                Text("BOZORCHA", color = Gold, fontWeight = FontWeight.Black, fontSize = 22.sp)
            }
        }
        Text(product.category ?: "Дигар", color = Muted, fontSize = 11.sp)
        Text(product.name, color = Ink, fontSize = 24.sp, fontWeight = FontWeight.Bold, lineHeight = 29.sp)
        Text("Тамос бо фурӯшанда", color = Ink, fontWeight = FontWeight.Bold, fontSize = 14.sp)
        if (store == null) Text("Маълумоти фурӯшанда дастрас нест", color = Muted, fontSize = 12.sp)
        Text("${product.price.toLong()} сомонӣ", color = Gold, fontSize = 23.sp, fontWeight = FontWeight.ExtraBold)
        Text(product.description?.takeIf { it.isNotBlank() } ?: "Тавсифи иловагӣ пешниҳод нашудааст.", color = Muted, fontSize = 13.sp)
        HorizontalDivider(color = Border)
        Text("МАЪЛУМОТИ МАҒОЗА", color = Gold, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
        Text(store?.name ?: "Мағоза", color = Ink, fontWeight = FontWeight.Bold, fontSize = 17.sp)
        store?.address?.let { Text("Суроға: $it", color = Muted, fontSize = 12.sp) }
        store?.phone?.let { Text("Телефон: $it", color = Muted, fontSize = 12.sp) }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            store?.whatsapp?.takeIf { it.isNotBlank() }?.let { value ->
                OutlinedButton(onClick = { onContact("https://wa.me/" + value.filter(Char::isDigit)) }, modifier = Modifier.weight(1f)) { Text("WhatsApp") }
            }
            store?.telegram?.takeIf { it.isNotBlank() }?.let { value ->
                OutlinedButton(onClick = { onContact(if (value.startsWith("https://")) value else "https://t.me/" + value.removePrefix("@")) }, modifier = Modifier.weight(1f)) { Text("Telegram") }
            }
        }
        store?.instagram?.trim()?.takeIf { it.isNotBlank() }?.let { value ->
            val url = if (value.startsWith("https://")) value else "https://www.instagram.com/" + value.removePrefix("@").trim('/')
            OutlinedButton(onClick = { onContact(url) }, modifier = Modifier.fillMaxWidth()) { Text("Instagram") }
        }
        store?.phone?.filter(Char::isDigit)?.takeIf { it.isNotBlank() }?.let { phone ->
            OutlinedButton(onClick = { onContact("tel:+$phone") }, modifier = Modifier.fillMaxWidth()) { Text("Занг задан") }
        }
        Button(
            onClick = onOrder, modifier = Modifier.fillMaxWidth().height(52.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Ink, contentColor = Gold),
            shape = RoundedCornerShape(13.dp)
        ) { Text("ФАРМОИШ ДОДАН", fontWeight = FontWeight.Bold, letterSpacing = 1.sp) }
    }
}

@Composable
private fun SellerScreen(modifier: Modifier, userId: String?, onRefresh: () -> Unit, busy: Boolean, setBusy: (Boolean) -> Unit) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var storeName by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var whatsapp by remember { mutableStateOf("") }
    var address by remember { mutableStateOf("") }
    var productName by remember { mutableStateOf("") }
    var price by remember { mutableStateOf("") }
    var productCategory by remember { mutableStateOf("Дигар") }
    var description by remember { mutableStateOf("") }
    var photoUrl by remember { mutableStateOf("") }
    var storeId by remember { mutableStateOf<String?>(null) }
    var storeStatus by remember { mutableStateOf<String?>(null) }
    var message by remember { mutableStateOf("Барои нашри маҳсулот аввал ба ҳисоб ворид шавед.") }

    suspend fun loadOwnStore() {
        if (userId == null) {
            storeId = null
            storeStatus = null
            return
        }
        val ownStore = SupabaseRepository.stores().firstOrNull { it.ownerId == userId }
        storeId = ownStore?.id
        storeStatus = ownStore?.status
        message = when (ownStore?.status) {
            "approved" -> "Мағозаи шумо фаъол аст. Маҳсулоти нав илова кунед."
            null -> "Мағозаи шумо ҳоло сабт нашудааст."
            else -> "Дархости мағоза қабул шуд. Пас аз тасдиқи маъмур метавонед маҳсулот нашр кунед."
        }
    }

    LaunchedEffect(userId) {
        runCatching { loadOwnStore() }
            .onFailure { message = it.message ?: "Маълумоти мағоза боргирӣ нашуд." }
    }

    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(17.dp), verticalArrangement = Arrangement.spacedBy(13.dp)) {
        item { ScreenHeader("Кабинети фурӯшанда", "МАҲСУЛОТ ВА МАҒОЗА") }
        item { Text(message, color = Muted, fontSize = 12.sp) }
        if (userId == null) {
            item { EmptyPanel("Аввал ворид шавед", "Барои сабти мағоза ва нашри маҳсулот ба бахши Ҳисоб гузаред.") }
        } else if (storeId == null) {
            item {
                FormCard("Мағозаи худро сабт кунед") {
                    StyledField("Номи мағоза", storeName, { storeName = it })
                    StyledField("Телефон", phone, { phone = it }, KeyboardType.Phone)
                    StyledField("WhatsApp", whatsapp, { whatsapp = it }, KeyboardType.Phone)
                    StyledField("Суроға", address, { address = it })
                    GoldButton("САБТ КАРДАНИ МАҒОЗА", busy) {
                        scope.launch {
                            setBusy(true)
                            runCatching {
                                require(storeName.isNotBlank()) { "Номи мағозаро ворид кунед." }
                                require(phone.isNotBlank()) { "Рақами телефонро ворид кунед." }
                                SupabaseRepository.createStore(userId, storeName.trim(), phone.trim(), whatsapp.trim(), address.trim())
                                loadOwnStore()
                            }.onSuccess {
                                Toast.makeText(context, "Дархости мағоза фиристода шуд.", Toast.LENGTH_LONG).show()
                                onRefresh()
                            }.onFailure { message = it.message ?: "Сабт нашуд." }
                            setBusy(false)
                        }
                    }
                }
            }
        } else if (storeStatus != "approved") {
            item {
                EmptyPanel("Интизори тасдиқи маъмур", "Дархости мағозаи шумо сабт шудааст. То тасдиқ шудан имкони нашри маҳсулот фаъол намешавад.")
                OutlinedButton(onClick = { scope.launch { runCatching { loadOwnStore() }.onFailure { message = it.message ?: "Хато" } } }) {
                    Text("Ҳолатро нав кардан")
                }
            }
        } else {
            item {
                FormCard("Маҳсулоти нав") {
                    StyledField("Номи маҳсулот", productName, { productName = it })
                    StyledField("Нарх (сомонӣ)", price, { price = it }, KeyboardType.Decimal)
                    StyledField("Категория", productCategory, { productCategory = it })
                    StyledField("Тавсиф", description, { description = it }, singleLine = false)
                    StyledField("Пайванди акс (ихтиёрӣ)", photoUrl, { photoUrl = it })
                    GoldButton("НАШР КАРДАН", busy) {
                        val amount = price.toDoubleOrNull()
                        if (productName.isBlank() || amount == null || amount < 0) {
                            Toast.makeText(context, "Ном ва нархи дурустро ворид кунед.", Toast.LENGTH_LONG).show()
                        } else scope.launch {
                            setBusy(true)
                            runCatching { SupabaseRepository.createProduct(storeId!!, productName.trim(), amount, productCategory.trim(), description.trim(), photoUrl.trim()) }
                                .onSuccess { productName = ""; price = ""; description = ""; photoUrl = ""; Toast.makeText(context, "Маҳсулот нашр шуд.", Toast.LENGTH_LONG).show(); onRefresh() }
                                .onFailure { message = it.message ?: "Маҳсулот нашр нашуд." }
                            setBusy(false)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AccountScreen(modifier: Modifier, userId: String?, busy: Boolean, setBusy: (Boolean) -> Unit, onAuth: () -> Unit) {
    val scope = rememberCoroutineScope()
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var signup by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }

    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(17.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { ScreenHeader("Ҳисоби ман", "ПРОФИЛ ВА ДАСТРАСӢ") }
        if (userId != null) {
            item {
                FormCard("Шумо ворид ҳастед") {
                    Text("Ҳисоб фаъол аст.", color = Muted, fontSize = 13.sp)
                    Text("ID: ${userId.take(8)}…", color = Muted, fontSize = 10.sp)
                    GoldButton("БАРОМАДАН АЗ ҲИСОБ", busy) {
                        scope.launch {
                            setBusy(true)
                            runCatching { SupabaseRepository.signOut() }
                                .onSuccess { message = "Аз ҳисоб баромадед."; onAuth() }
                                .onFailure { message = it.message ?: "Баромадан иҷро нашуд." }
                            setBusy(false)
                        }
                    }
                    if (message.isNotBlank()) Text(message, color = Muted, fontSize = 12.sp)
                }
            }
        } else {
            item {
                FormCard(if (signup) "Сабти ҳисоби нав" else "Воридшавӣ") {
                    StyledField("Email", email, { email = it })
                    OutlinedTextField(
                        value = password, onValueChange = { password = it },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Парол") },
                        singleLine = true, visualTransformation = PasswordVisualTransformation(),
                        shape = RoundedCornerShape(12.dp)
                    )
                    GoldButton(if (signup) "САБТ ШУДАН" else "ВОРИД ШУДАН", busy) {
                        scope.launch {
                            setBusy(true)
                            runCatching {
                                if (signup) SupabaseRepository.signUp(email.trim(), password)
                                else SupabaseRepository.signIn(email.trim(), password)
                            }.onSuccess {
                                message = if (signup) "Ҳисоб сохта шуд. Агар тасдиқи email фаъол бошад, почтаро тасдиқ кунед." else "Ворид шудед."
                                onAuth()
                            }.onFailure { message = it.message ?: "Воридшавӣ нашуд." }
                            setBusy(false)
                        }
                    }
                    TextButton(onClick = { signup = !signup; message = "" }) {
                        Text(if (signup) "Аллакай ҳисоб доред? Ворид шавед" else "Ҳисоб надоред? Сабти нав")
                    }
                    if (message.isNotBlank()) Text(message, color = Muted, fontSize = 12.sp)
                }
            }
        }
        item { EmptyPanel("Дастгирии BOZORCHA", "Барои саволҳо ва масъалаҳои фармоишӣ бо маъмур тамос гиред.") }
    }
}

@Composable
private fun OrdersScreen(modifier: Modifier, orders: List<OrderRow>, userId: String?, onRefresh: () -> Unit) {
    var chatOrder by remember { mutableStateOf<OrderRow?>(null) }
    LaunchedEffect(userId) { if (userId != null) onRefresh() }
    val mine = orders.filter { it.buyerId == userId || it.sellerId == userId }.sortedByDescending { it.createdAt ?: "" }
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(17.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { ScreenHeader("Фармоишҳои ман", "ХАРИД ВА ФУРӮШ") }
        if (userId == null) item { EmptyPanel("Воридшавӣ лозим аст", "Барои дидани фармоишҳо ба бахши Ҳисоб ворид шавед.") }
        else if (mine.isEmpty()) item { EmptyPanel("Ҳоло фармоиш нест", "Вақте фармоиш диҳед ё қабул кунед, он дар ин ҷо пайдо мешавад.") }
        items(mine) { order ->
            Surface(color = CardWhite, shape = RoundedCornerShape(16.dp), border = BorderStroke(1.dp, Border)) {
                Column(Modifier.fillMaxWidth().padding(15.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(order.productName, fontWeight = FontWeight.Bold, color = Ink)
                    Text("${order.quantity} адад  •  ${order.price.toLong()} сомонӣ", color = Muted, fontSize = 12.sp)
                    Text("Ҳолат: ${order.status}", color = Gold, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    TextButton(onClick = { chatOrder = order }) { Text("Чат бо фурӯшанда / харидор", color = Gold) }
                    Text(if (order.sellerId == userId) "Шумо фурӯшанда ҳастед" else "Шумо харидор ҳастед", color = Muted, fontSize = 10.sp)
                }
            }
        }
    }
    chatOrder?.let { order -> OrderChat(order, userId, { chatOrder = null }) }
}


@Composable
private fun AdminScreen(
    modifier: Modifier,
    stores: List<Store>,
    isOwner: Boolean,
    onRefresh: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var targetUserId by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var admins by remember { mutableStateOf<List<AdminRow>>(emptyList()) }
    LaunchedEffect(isOwner) { if (isOwner) runCatching { SupabaseRepository.admins() }.onSuccess { admins = it } }
    val pending = stores.filter { !it.status.equals("approved", ignoreCase = true) }

    LazyColumn(
        modifier.fillMaxSize(),
        contentPadding = PaddingValues(17.dp),
        verticalArrangement = Arrangement.spacedBy(13.dp)
    ) {
        item { ScreenHeader("Панели маъмур", "БОЗОРЧА • ДАСТРАСИИ МАҲДУД") }
        item {
            FormCard("Муҳофизати маъмурият") {
                Text("Ин бахш танҳо барои ҳисобҳое намоён аст, ки дар ҷадвали муҳофизатшудаи admins иҷозат доранд. Танҳо соҳиби асосӣ метавонад маъмури нав илова кунад.", color = Muted, fontSize = 12.sp)
                Text("Ҳолат: Дастрасии маъмурӣ тасдиқ шуд", color = Color(0xFF287A50), fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
        }
        if (isOwner) {
            item {
                FormCard("Иҷозат додан ба маъмури нав") {
                    StyledField("UUID-и ҳисоби Supabase", targetUserId, { targetUserId = it.trim() })
                    GoldButton("ДОДАНИ ҲУҚУҚИ АДМИН", busy) {
                        val valid = runCatching { java.util.UUID.fromString(targetUserId.trim()) }.isSuccess
                        if (!valid) {
                            message = "UUID нодуруст аст. UUID-и корбарро аз Supabase Auth гиред."
                        } else {
                            scope.launch {
                                busy = true
                                runCatching { SupabaseRepository.grantAdmin(targetUserId.trim()) }
                                    .onSuccess { message = "Дастрасии маъмурӣ дода шуд."; targetUserId = ""; admins = SupabaseRepository.admins(); onRefresh() }
                                    .onFailure { message = it.message ?: "Иҷозат дода нашуд." }
                                busy = false
                            }
                        }
                    }
                    Text("Муҳофизат: сервер танҳо ба соҳиби асосии BOZORCHA иҷозати илова кардани админ медиҳад. Иваз кардани интерфейс ё сохтани APK ин қоидаро бекор карда наметавонад.", color = Muted, fontSize = 11.sp)
                    if (message.isNotBlank()) Text(message, color = Gold, fontSize = 12.sp)
                }
            }
        }
        if (isOwner) {
            item { SectionTitle("Маъмурони иҷозатдодашуда", "РӮЙХАТИ ДАСТРАСӢ") }
            items(admins, key = { it.userId }) { admin ->
                Surface(color = CardWhite, shape = RoundedCornerShape(13.dp), border = BorderStroke(1.dp, Border)) {
                    Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f)) {
                            Text(if (admin.userId == "c7825b44-4bc8-40ba-a05f-ab5fd76e447d") "Соҳиби асосӣ" else "Маъмури иҷозатдодашуда", color = Ink, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Text(admin.userId, color = Muted, fontSize = 9.sp)
                        }
                        if (admin.userId != "c7825b44-4bc8-40ba-a05f-ab5fd76e447d") {
                            TextButton(onClick = {
                                scope.launch {
                                    busy = true
                                    runCatching { SupabaseRepository.revokeAdmin(admin.userId) }
                                        .onSuccess { admins = SupabaseRepository.admins(); message = "Дастрасӣ бекор карда шуд." }
                                        .onFailure { message = it.message ?: "Бекор кардан нашуд." }
                                    busy = false
                                }
                            }) { Text("Бекор", color = Color(0xFFB13E35)) }
                        }
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Мағозаҳо барои баррасӣ", color = Ink, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                TextButton(onClick = onRefresh) { Text("Навсозӣ", color = Gold) }
            }
        }
        if (pending.isEmpty()) {
            item { EmptyPanel("Мағозаи интизори тасдиқ нест", "Ҳамаи мағозаҳои воридшуда баррасӣ шудаанд.") }
        } else {
            items(pending, key = { it.id }) { store ->
                Surface(color = CardWhite, shape = RoundedCornerShape(16.dp), border = BorderStroke(1.dp, Border)) {
                    Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                        Text(store.name, color = Ink, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                        Text("Ҳолат: ${store.status ?: "pending"}", color = Gold, fontSize = 11.sp)
                        store.address?.let { Text("Суроға: $it", color = Muted, fontSize = 11.sp) }
                        store.phone?.let { Text("Телефон: $it", color = Muted, fontSize = 11.sp) }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = {
                                    scope.launch {
                                        busy = true
                                        runCatching { SupabaseRepository.setStoreStatus(store.id, "approved") }
                                            .onSuccess { message = "Мағоза тасдиқ шуд."; onRefresh() }
                                            .onFailure { message = it.message ?: "Тасдиқ нашуд." }
                                        busy = false
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Ink, contentColor = Gold)
                            ) { Text("Тасдиқ", fontWeight = FontWeight.Bold) }
                            OutlinedButton(
                                onClick = {
                                    scope.launch {
                                        busy = true
                                        runCatching { SupabaseRepository.setStoreStatus(store.id, "rejected") }
                                            .onSuccess { message = "Мағоза рад карда шуд."; onRefresh() }
                                            .onFailure { message = it.message ?: "Амалиёт иҷро нашуд." }
                                        busy = false
                                    }
                                }
                            ) { Text("Рад кардан") }
                        }
                    }
                }
            }
        }
        if (message.isNotBlank()) item { Text(message, color = Muted, fontSize = 12.sp) }
    }
}

@Composable
private fun ScreenHeader(title: String, overline: String) {
    Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
        Text(overline, color = Gold, fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.6.sp)
        Text(title, color = Ink, fontSize = 25.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun SectionTitle(title: String, eyebrow: String) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.SpaceBetween) {
        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(eyebrow, color = Gold, fontSize = 9.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.Bold)
            Text(title, color = Ink, fontSize = 19.sp, fontWeight = FontWeight.Bold)
        }
        Box(Modifier.width(35.dp).height(2.dp).background(Gold))
    }
}

@Composable
private fun FormCard(title: String, content: @Composable ColumnScope.() -> Unit) {
    Surface(color = CardWhite, shape = RoundedCornerShape(18.dp), border = BorderStroke(1.dp, Border)) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(title, color = Ink, fontSize = 17.sp, fontWeight = FontWeight.Bold)
            content()
        }
    }
}

@Composable
private fun StyledField(
    label: String, value: String, onValueChange: (String) -> Unit,
    keyboard: KeyboardType = KeyboardType.Text, singleLine: Boolean = true
) {
    OutlinedTextField(
        value = value, onValueChange = onValueChange, modifier = Modifier.fillMaxWidth(),
        label = { Text(label, fontSize = 12.sp) }, singleLine = singleLine,
        keyboardOptions = KeyboardOptions(keyboardType = keyboard),
        shape = RoundedCornerShape(12.dp),
        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Gold, unfocusedBorderColor = Border)
    )
}

@Composable
private fun GoldButton(text: String, busy: Boolean, onClick: () -> Unit) {
    Button(
        onClick = onClick, enabled = !busy, modifier = Modifier.fillMaxWidth().height(49.dp),
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = Ink)
    ) {
        if (busy) CircularProgressIndicator(Modifier.size(18.dp), color = Ink, strokeWidth = 2.dp)
        else Text(text, fontWeight = FontWeight.ExtraBold, letterSpacing = .8.sp)
    }
}

@Composable
private fun LoadingPanel() {
    Surface(color = CardWhite, shape = RoundedCornerShape(14.dp)) {
        Row(Modifier.fillMaxWidth().padding(20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            CircularProgressIndicator(Modifier.size(22.dp), color = Gold, strokeWidth = 2.dp)
            Text("Маҳсулот боргирӣ шуда истодааст…", color = Muted, fontSize = 12.sp)
        }
    }
}

@Composable
private fun EmptyPanel(title: String, subtitle: String) {
    Surface(color = CardWhite, shape = RoundedCornerShape(16.dp), border = BorderStroke(1.dp, Border)) {
        Column(Modifier.fillMaxWidth().padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(7.dp)) {
            Box(Modifier.size(42.dp).clip(CircleShape).background(Color(0xFFF0E7D5)), contentAlignment = Alignment.Center) {
                Text("✦", color = Gold, fontSize = 22.sp)
            }
            Text(title, color = Ink, fontWeight = FontWeight.Bold)
            Text(subtitle, color = Muted, fontSize = 11.sp)
        }
    }
}

@Composable
private fun AssistantDialog(products: List<Product>, onClose: () -> Unit, onProduct: (Product) -> Unit) {
    var input by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("Салом! Номи мол ё категорияро нависед. Привет! Что ищете?") }
    var matches by remember { mutableStateOf<List<Product>>(emptyList()) }
    AlertDialog(onDismissRequest = onClose, title = { Text("Ёрдамчии BOZORCHA", color = Gold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(answer)
                LazyColumn(Modifier.heightIn(max = 220.dp)) {
                    items(matches, key = { it.id }) { p ->
                        Text("${p.name} • ${p.price} сомонӣ", Modifier.fillMaxWidth().clickable { onProduct(p) }.padding(10.dp), color = Gold)
                    }
                }
                OutlinedTextField(value = input, onValueChange = { input = it }, label = { Text("Савол ё номи мол") }, singleLine = true)
            }
        },
        confirmButton = {
            TextButton(onClick = {
                val q = input.trim().lowercase()
                val words = q.split(Regex("[^\\p{L}\\p{N}]+")).filter { it.length >= 3 && it !in setOf("найди", "мне", "покажи", "мол", "молро", "барои", "ҷустуҷӯ", "есть", "какой", "чанд", "доред") }
                matches = if (words.isEmpty()) emptyList() else products.filter { p ->
                    val hay = listOf(p.name, p.category.orEmpty(), p.description.orEmpty()).joinToString(" ").lowercase()
                    words.any { hay.contains(it) }
                }.take(10)
                answer = when {
                    matches.isNotEmpty() -> "Молҳои мувофиқ: ${matches.size}. Барои дидан пахш кунед."
                    q.contains("салом") || q.contains("привет") -> "Салом! Номи молро нависед."
                    else -> "Мол ёфт нашуд. Номи кӯтоҳ ё категорияро нависед."
                }
                input = ""
            }) { Text("Ҷустуҷӯ") }
        }, dismissButton = { TextButton(onClick = onClose) { Text("Пӯшидан") } })
}

@Composable
private fun OrderChat(order: OrderRow, userId: String?, close: () -> Unit) {
    val scope = rememberCoroutineScope()
    var messages by remember(order.id) { mutableStateOf<List<ChatMessage>>(emptyList()) }
    var input by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    LaunchedEffect(order.id) {
        while (true) {
            runCatching { SupabaseRepository.messages(order.id) }
                .onSuccess { messages = it; error = "" }
                .onFailure { error = "Паёмҳо бор нашуданд." }
            kotlinx.coroutines.delay(4000)
        }
    }
    AlertDialog(onDismissRequest = close, title = { Text("Чат • ${order.productName}", color = Ink) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                LazyColumn(Modifier.fillMaxWidth().height(230.dp), reverseLayout = true) {
                    items(messages.asReversed()) { m ->
                        Column(Modifier.fillMaxWidth().padding(4.dp), horizontalAlignment = if (m.senderId == userId) Alignment.End else Alignment.Start) {
                            Surface(color = if (m.senderId == userId) Color(0xFFF0E7D5) else CardWhite, shape = RoundedCornerShape(12.dp)) {
                                Text(m.message, Modifier.padding(10.dp), color = Ink)
                            }
                        }
                    }
                }
                if (error.isNotBlank()) Text(error, color = Color.Red)
                OutlinedTextField(value = input, onValueChange = { input = it.take(2000) }, label = { Text("Паём") }, modifier = Modifier.fillMaxWidth())
            }
        },
        confirmButton = { TextButton(enabled = input.isNotBlank() && !sending, onClick = {
            val msg = input.trim()
            scope.launch {
                sending = true
                runCatching { SupabaseRepository.sendMessage(order.id, msg) }
                    .onSuccess { input = ""; messages = SupabaseRepository.messages(order.id); error = "" }
                    .onFailure { error = it.message ?: "Паём фиристода нашуд." }
                sending = false
            }
        }) { Text("Фиристодан") } },
        dismissButton = { TextButton(onClick = close) { Text("Пӯшидан") } }
    )
}
