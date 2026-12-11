// ==========================================
// STAYVUE - HOTEL BOOKING DASHBOARD
// ==========================================

// HOTEL DATA

const hotels = [
    {
        id: 1,
        name: "The Grand Palace",
        location: "Jaipur, Rajasthan",
        type: "Hotel",
        price: 4500,
        rating: 4.8,
        reviews: 245,
        maxGuests: 4,
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Pool", "Restaurant", "Parking"]
    },
    {
        id: 2,
        name: "Ocean Pearl Resort",
        location: "Goa, India",
        type: "Resort",
        price: 6500,
        rating: 4.9,
        reviews: 312,
        maxGuests: 5,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Pool", "Spa", "Restaurant"]
    },
    {
        id: 3,
        name: "Mountain Escape Villa",
        location: "Manali, Himachal Pradesh",
        type: "Villa",
        price: 3800,
        rating: 4.7,
        reviews: 186,
        maxGuests: 3,
        image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Parking", "Restaurant"]
    },
    {
        id: 4,
        name: "The Royal Heritage",
        location: "Udaipur, Rajasthan",
        type: "Hotel",
        price: 8500,
        rating: 5.0,
        reviews: 420,
        maxGuests: 6,
        image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Pool", "Spa", "Restaurant", "Parking"]
    },
    {
        id: 5,
        name: "Palm Garden Retreat",
        location: "Kerala, India",
        type: "Resort",
        price: 5500,
        rating: 4.8,
        reviews: 278,
        maxGuests: 4,
        image: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Pool", "Spa", "Parking"]
    },
    {
        id: 6,
        name: "Urban Boutique Suites",
        location: "Bengaluru, Karnataka",
        type: "Boutique",
        price: 3200,
        rating: 4.6,
        reviews: 156,
        maxGuests: 3,
        image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85",
        amenities: ["Wi-Fi", "Restaurant", "Parking"]
    }
];


// ==========================================
// ELEMENT REFERENCES
// ==========================================

const destinationInput = document.getElementById("destination");
const checkinInput = document.getElementById("checkin");
const checkoutInput = document.getElementById("checkout");
const guestsInput = document.getElementById("guests");

const searchBtn = document.getElementById("searchBtn");
const roomGrid = document.getElementById("roomGrid");
const roomCount = document.getElementById("roomCount");

const priceRange = document.getElementById("priceRange");
const priceValue = document.getElementById("priceValue");
const amenityFilter = document.getElementById("amenity-filter");
const typeFilter = document.getElementById("type-filter");
const sortSelect = document.getElementById("sortSelect");
const resetFilters = document.getElementById("resetFilters");

const bookingModal = document.getElementById("bookingModal");
const bookingTitle = document.getElementById("bookingTitle");
const bookingDetails = document.getElementById("bookingDetails");
const closeModal = document.getElementById("closeModal");
const confirmBooking = document.getElementById("confirmBooking");

const loginBtn = document.getElementById("loginBtn");
const bookingHistory = document.getElementById("bookingHistory");


// ==========================================
// BOOKING STORAGE
// ==========================================

const STORAGE_KEY = "stayvue_bookings";

function getBookings() {
    try {
        const savedBookings = localStorage.getItem(STORAGE_KEY);
        const bookings = savedBookings ? JSON.parse(savedBookings) : [];

        return Array.isArray(bookings) ? bookings : [];
    } catch (error) {
        console.error("Unable to read bookings:", error);
        return [];
    }
}

function saveBookings(bookings) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error("Unable to save bookings:", error);
        alert("Your booking could not be saved in this browser.");
        return false;
    }
}


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function calculateNights(checkin, checkout) {
    const start = new Date(checkin + "T00:00:00");
    const end = new Date(checkout + "T00:00:00");

    return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

function formatDate(dateString) {
    if (!dateString) return "Not selected";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ==========================================
// HOTEL DISPLAY
// ==========================================

function displayHotels(hotelList) {

    roomGrid.innerHTML = "";

    if (hotelList.length === 0) {
        roomGrid.innerHTML = `
            <div class="no-results">
                <i class="fa-solid fa-hotel"></i>
                <h3>No stays found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        roomCount.textContent = "No properties found";
        return;
    }

    roomCount.textContent =
        `Showing ${hotelList.length} beautiful ${hotelList.length === 1 ? "stay" : "stays"}`;

    hotelList.forEach(hotel => {

        const amenityHTML = hotel.amenities.map(amenity => `
            <span>${escapeHTML(amenity)}</span>
        `).join("");

        const card = document.createElement("article");
        card.className = "room-card";

        card.innerHTML = `
            <img
                src="${escapeHTML(hotel.image)}"
                alt="${escapeHTML(hotel.name)}"
                class="room-image"
                loading="lazy"
            >

            <div class="room-info">

                <p class="room-location">
                    <i class="fa-solid fa-location-dot"></i>
                    ${escapeHTML(hotel.location)}
                </p>

                <h3>${escapeHTML(hotel.name)}</h3>

                <div class="room-rating">
                    <i class="fa-solid fa-star"></i>
                    ${hotel.rating}
                    <span>(${hotel.reviews} reviews)</span>
                </div>

                <div class="room-amenities">
                    ${amenityHTML}
                </div>

                <div class="room-bottom">

                    <div class="room-price">
                        ${formatPrice(hotel.price)}
                        <small>per night</small>
                    </div>

                    <button class="book-btn" data-hotel-id="${hotel.id}">
                        Book Now
                    </button>

                </div>
            </div>
        `;

        roomGrid.appendChild(card);
    });
}


// ==========================================
// FILTER AND SORT HOTELS
// ==========================================

function filterHotels() {

    let filteredHotels = [...hotels];

    const destination = destinationInput.value.trim().toLowerCase();
    const maxPrice = Number(priceRange.value);
    const selectedAmenity = amenityFilter.value;
    const selectedType = typeFilter.value;
    const selectedGuests = Number(guestsInput.value);
    const sorting = sortSelect.value;

    if (destination) {
        filteredHotels = filteredHotels.filter(hotel =>
            hotel.name.toLowerCase().includes(destination) ||
            hotel.location.toLowerCase().includes(destination)
        );
    }

    filteredHotels = filteredHotels.filter(hotel =>
        hotel.price <= maxPrice
    );

    if (selectedAmenity !== "all") {
        filteredHotels = filteredHotels.filter(hotel =>
            hotel.amenities.includes(selectedAmenity)
        );
    }

    if (selectedType !== "all") {
        filteredHotels = filteredHotels.filter(hotel =>
            hotel.type === selectedType
        );
    }

    filteredHotels = filteredHotels.filter(hotel =>
        hotel.maxGuests >= selectedGuests
    );

    if (sorting === "low-high") {
        filteredHotels.sort((a, b) => a.price - b.price);
    }

    if (sorting === "high-low") {
        filteredHotels.sort((a, b) => b.price - a.price);
    }

    if (sorting === "rating") {
        filteredHotels.sort((a, b) => b.rating - a.rating);
    }

    displayHotels(filteredHotels);
}


// ==========================================
// DATE VALIDATION
// ==========================================

function validateDates() {

    const checkin = checkinInput.value;
    const checkout = checkoutInput.value;

    if (!checkin || !checkout) {
        alert("Please select both check-in and check-out dates.");
        return false;
    }

    if (checkin < getToday()) {
        alert("Check-in date cannot be in the past.");
        return false;
    }

    if (checkout <= checkin) {
        alert("Check-out must be after check-in.");
        return false;
    }

    return true;
}


// ==========================================
// BOOKING MODAL
// ==========================================

let selectedHotel = null;
let selectedNights = 0;
let selectedTotal = 0;

function openBookingModal(hotel) {

    if (!validateDates()) return;

    const nights = calculateNights(
        checkinInput.value,
        checkoutInput.value
    );

    if (nights <= 0) {
        alert("Please choose valid dates.");
        return;
    }

    selectedHotel = hotel;
    selectedNights = nights;
    selectedTotal = hotel.price * nights;

    bookingTitle.textContent = "Booking Summary";

    bookingDetails.textContent =
        `Hotel: ${hotel.name}\n` +
        `Location: ${hotel.location}\n` +
        `Check-in: ${formatDate(checkinInput.value)}\n` +
        `Check-out: ${formatDate(checkoutInput.value)}\n` +
        `Guests: ${guestsInput.value}\n` +
        `Nights: ${nights}\n` +
        `Price per night: ${formatPrice(hotel.price)}\n` +
        `Total amount: ${formatPrice(selectedTotal)}`;

    confirmBooking.textContent = "Confirm Booking";
    confirmBooking.style.display = "block";
    confirmBooking.disabled = false;

    bookingModal.classList.add("show");
    bookingModal.setAttribute("aria-hidden", "false");
}

function closeBookingModal() {
    bookingModal.classList.remove("show");
    bookingModal.setAttribute("aria-hidden", "true");
    selectedHotel = null;
}


// ==========================================
// CONFIRM BOOKING
// ==========================================

function completeBooking() {

    if (!selectedHotel) return;

    const bookings = getBookings();

    const booking = {
        id: "SV" + Date.now().toString().slice(-9),
        hotelId: selectedHotel.id,
        hotelName: selectedHotel.name,
        location: selectedHotel.location,
        checkin: checkinInput.value,
        checkout: checkoutInput.value,
        guests: Number(guestsInput.value),
        nights: selectedNights,
        pricePerNight: selectedHotel.price,
        total: selectedTotal,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    };

    bookings.unshift(booking);

    if (!saveBookings(bookings)) return;

    bookingTitle.textContent = "Booking Confirmed!";

    bookingDetails.textContent =
        `Your reservation has been saved successfully.\n\n` +
        `Booking ID: ${booking.id}\n` +
        `Hotel: ${booking.hotelName}\n` +
        `Total: ${formatPrice(booking.total)}\n\n` +
        `Visit My Bookings to view your reservation.`;

    confirmBooking.textContent = "Done";
    confirmBooking.disabled = false;

    selectedHotel = null;

confirmBooking.onclick = function() {
    confirmBooking.onclick = null;
    closeBookingModal();
    displayBookingHistory();

    document.getElementById("myBookings").scrollIntoView({
        behavior: "smooth"
    });
};

    displayBookingHistory();
}


// ==========================================
// MY BOOKINGS DISPLAY
// ==========================================

function displayBookingHistory() {

    const bookings = getBookings();

    if (bookings.length === 0) {
        bookingHistory.innerHTML = `
            <div class="empty-bookings">
                <i class="fa-solid fa-calendar-check"></i>
                <h3>No bookings yet</h3>
                <p>Your confirmed reservations will appear here.</p>
            </div>
        `;

        return;
    }

    bookingHistory.innerHTML = bookings.map(booking => {

        return `
            <article class="booking-card">

                <div class="booking-card-header">
                    <div>
                        <h3>${escapeHTML(booking.hotelName)}</h3>
                        <p class="booking-id">
                            Booking ID: ${escapeHTML(booking.id)}
                        </p>
                        <p class="booking-id">
                            <i class="fa-solid fa-location-dot"></i>
                            ${escapeHTML(booking.location)}
                        </p>
                    </div>

                    <span class="booking-status">
                        ${escapeHTML(booking.status)}
                    </span>
                </div>

                <div class="booking-card-details">

                    <div>
                        <p class="booking-detail-label">Check-in</p>
                        <p class="booking-detail-value">
                            ${formatDate(booking.checkin)}
                        </p>
                    </div>

                    <div>
                        <p class="booking-detail-label">Check-out</p>
                        <p class="booking-detail-value">
                            ${formatDate(booking.checkout)}
                        </p>
                    </div>

                    <div>
                        <p class="booking-detail-label">Guests</p>
                        <p class="booking-detail-value">
                            ${booking.guests}
                        </p>
                    </div>

                    <div>
                        <p class="booking-detail-label">Duration</p>
                        <p class="booking-detail-value">
                            ${booking.nights} nights
                        </p>
                    </div>

                </div>

                <div class="booking-card-footer">

                    <div class="booking-total">
                        ${formatPrice(booking.total)}
                        <small>Total booking amount</small>
                    </div>

                    <button
                        class="cancel-booking-btn"
                        data-booking-id="${escapeHTML(booking.id)}"
                    >
                        Cancel Booking
                    </button>

                </div>

            </article>
        `;

    }).join("");
}


// ==========================================
// CANCEL BOOKING
// ==========================================

function cancelBooking(bookingId) {

    const bookings = getBookings();

    const booking = bookings.find(item => item.id === bookingId);

    if (!booking) return;

    const confirmed = confirm(
        `Are you sure you want to cancel your reservation at ${booking.hotelName}?`
    );

    if (!confirmed) return;

    const updatedBookings = bookings.filter(
        item => item.id !== bookingId
    );

    if (!saveBookings(updatedBookings)) return;

    displayBookingHistory();

    alert("Your demo reservation has been cancelled.");
}


// ==========================================
// EVENT LISTENERS
// ==========================================

// Search

searchBtn.addEventListener("click", function() {

    if (checkinInput.value || checkoutInput.value) {
        if (!validateDates()) return;
    }

    filterHotels();

    document.querySelector(".hotels-section").scrollIntoView({
        behavior: "smooth"
    });
});

destinationInput.addEventListener("input", filterHotels);


// Filters

priceRange.addEventListener("input", function() {
    priceValue.textContent = this.value;
    filterHotels();
});

amenityFilter.addEventListener("change", filterHotels);
typeFilter.addEventListener("change", filterHotels);
sortSelect.addEventListener("change", filterHotels);
guestsInput.addEventListener("change", filterHotels);


// Reset filters

resetFilters.addEventListener("click", function() {

    destinationInput.value = "";
    priceRange.value = 10000;
    priceValue.textContent = "10000";
    amenityFilter.value = "all";
    typeFilter.value = "all";
    sortSelect.value = "recommended";
    guestsInput.value = "2";

    checkinInput.value = "";
    checkoutInput.value = "";

    checkoutInput.min = getToday();

    filterHotels();
});


// Hotel booking buttons

roomGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".book-btn");

    if (!button) return;

    const hotelId = Number(button.dataset.hotelId);

    const hotel = hotels.find(item => item.id === hotelId);

    if (hotel) {
        openBookingModal(hotel);
    }
});


// Booking confirmation

confirmBooking.addEventListener("click", completeBooking);


// Close modal

closeModal.addEventListener("click", closeBookingModal);

bookingModal.addEventListener("click", function(event) {
    if (event.target === bookingModal) {
        closeBookingModal();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && bookingModal.classList.contains("show")) {
        closeBookingModal();
    }
});


// Booking history cancellation

bookingHistory.addEventListener("click", function(event) {

    const button = event.target.closest(".cancel-booking-btn");

    if (!button) return;

    cancelBooking(button.dataset.bookingId);
});


// Date restrictions

checkinInput.min = getToday();
checkoutInput.min = getToday();

checkinInput.addEventListener("change", function() {

    checkoutInput.min = this.value || getToday();

    if (checkoutInput.value && checkoutInput.value <= this.value) {
        checkoutInput.value = "";
    }
});


// Sign in placeholder

loginBtn.addEventListener("click", function() {
    alert("Welcome to StayVue! User authentication will be added in a future upgrade.");
});


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

displayHotels(hotels);
displayBookingHistory();

console.log("StayVue website loaded successfully!");