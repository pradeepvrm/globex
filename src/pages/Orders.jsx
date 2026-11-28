import { Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchApi } from "../data/api";
import { useAuth } from "../auth/AuthContext";

const formatPrice = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;
const apiBaseUrl = import.meta.env.DEV
  ? ""
  : (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const PAYMENT_LABELS = {
  card: "Credit / debit card",
  cod: "Cash on delivery",
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function Orders({ embedded = false }) {
  const { isSignedIn, user } = useAuth();
  const userId = user?.id ?? "guest";

  if (!isSignedIn) {
    return <Navigate to="/sign-in" />;
  }

  return <OrdersForUser userId={userId} embedded={embedded} />;
}

function OrdersForUser({ userId, embedded }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const url = `${import.meta.env.VITE_API_URL}/api/orders/${userId}`;
    const controller = new AbortController();

    const fetchOrders = async () => {
      setLoadError("");
      try {
        const data = await fetchApi(url, { signal: controller.signal });
        setOrders(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load orders", error);
          setLoadError(error.message || "Could not connect to the order service.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [userId]);

  const OrdersWrapper = embedded ? "div" : "main";

  return (
    <>
      <OrdersWrapper className={embedded ? "bg-white" : "min-h-[55vh] bg-[#f9faff]"}>
        <section className={embedded ? "w-full px-4 py-6 sm:px-6 sm:py-7 lg:px-8" : "mx-auto w-full max-w-300 px-4 py-8 sm:px-6 lg:px-8 lg:py-12"}>
          <div className={`mb-7 flex flex-wrap items-end justify-between gap-3${embedded ? " sm:mb-6" : ""}`}>
            <div>
              <h1 className="text-2xl font-bold text-blue-950 sm:text-2xl">Your Orders</h1>
              <p className="mt-2 text-sm text-[#646464]">
                {orders.length} {orders.length === 1 ? "order" : "orders"} placed
              </p>
            </div>
            <Link to="/products" className="text-xs font-bold text-blue-950 underline underline-offset-4 hover:text-[#646464]">
              Continue shopping
            </Link>
          </div>

          {isLoading ? (
            <p className="py-12 text-center text-sm text-[#646464]">Loading orders...</p>
          ) : loadError ? (
            <p role="alert" className="rounded-xl border border-[#fecdca] bg-white px-5 py-8 text-center text-sm text-[#b42318]">
              {loadError}
            </p>
          ) : orders.length ? (
            <ul className="space-y-5">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </ul>
          ) : (
            <section className="rounded-xl border border-[#e8e8e8] bg-white px-5 py-12 text-center shadow-[0_0_20px_rgba(0,0,0,0.04)]">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#f0f0f0] text-[#646464]" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z" />
                  <path d="M4 7.5 12 12l8-4.5M12 12v9" />
                </svg>
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#00071b]">No orders yet</h2>
              <p className="mt-2 text-xs text-[#646464]">Once you place an order, it will appear here.</p>
              <Link to="/products" className="mt-5 inline-flex rounded-md bg-[#00071b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#17213a]">
                Start shopping
              </Link>
            </section>
          )}
        </section>
      </OrdersWrapper>
    </>
  );
}

function OrderCard({ order }) {
  const items = order.items.filter((item) => (
    item && typeof item.id === "number" && Number.isInteger(item.quantity) && item.quantity > 0
  ));
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const total = Number(order.total ?? items.reduce((amount, item) => amount + item.price * item.quantity, 0));

  return (
    <li>
      <article className="overflow-hidden rounded-xl border border-[#e8e8e8] bg-white shadow-[0_0_20px_rgba(0,0,0,0.04)]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e8e8] bg-[#f8f9fb] px-4 py-4 sm:px-5">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-[#848484]">Order</dt>
              <dd className="mt-1 text-xs font-bold text-[#00071b] sm:text-sm">#{order.id}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-[#848484]">Placed</dt>
              <dd className="mt-1 text-xs font-semibold text-[#272727] sm:text-sm">{formatDate(order.placedAt)}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-[#848484]">Total</dt>
              <dd className="mt-1 text-xs font-bold text-[#00071b] sm:text-sm">{formatPrice(total)}</dd>
            </div>
          </dl>
          <span className="rounded-full bg-[#ecfdf3] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#039855]">
            {order.status || "Confirmed"}
          </span>
        </header>

        <ul className="divide-y divide-[#e8e8e8]">
          {items.map((item) => (
            <OrderItem key={`${item.id}-${item.size || "one-size"}`} item={item} canReview={order.status?.toLowerCase() === "delivered"} />
          ))}
        </ul>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e8e8] px-4 py-3.5 text-[10px] text-[#848484] sm:px-5">
          <span>{itemCount} {itemCount === 1 ? "item" : "items"} · {PAYMENT_LABELS[order.paymentMethod] || "Payment confirmed"}</span>
          <span>Free delivery on orders over Rs. 1000</span>
        </footer>
      </article>
    </li>
  );
}

function OrderItem({ item, canReview }) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [review, setReview] = useState({ rating: 0, title: "", body: "" });
  const [hasReview, setHasReview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function openReview() {
    setIsReviewOpen(true);
    setIsLoading(true);
    setError("");
    try {
      const existingReview = await fetchApi(`${apiBaseUrl}/api/products/${item.id}/reviews/mine`);
      if (existingReview) {
        setHasReview(true);
        setReview({ rating: existingReview.rating, title: existingReview.title || "", body: existingReview.body || "" });
      } else {
        setHasReview(false);
        setReview({ rating: 0, title: "", body: "" });
      }
    } catch (fetchError) {
      setError(fetchError.message || "Could not load your review.");
    } finally {
      setIsLoading(false);
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!review.rating) {
      setError("Choose a star rating before submitting.");
      return;
    }
    setIsSaving(true);
    setError("");
    try {
      await fetchApi(`${apiBaseUrl}/api/products/${item.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
      });
      setHasReview(true);
      setIsReviewOpen(false);
    } catch (saveError) {
      setError(saveError.message || "Could not save your review.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteReview() {
    setIsDeleting(true);
    setError("");
    try {
      await fetchApi(`${apiBaseUrl}/api/products/${item.id}/reviews/mine`, {
        method: "DELETE",
      });
      setHasReview(false);
      setReview({ rating: 0, title: "", body: "" });
      setIsReviewOpen(false);
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete your review.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <li>
      <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5">
        <Link to={`/products/${item.id}`} className="shrink-0">
          <img src={item.image} alt={item.imageAlt || item.name} className="h-20 w-16 rounded-md bg-[#f0f0f0] object-cover" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] text-[#848484]">{item.brand}</p>
          <h2 className="mt-1 line-clamp-2 text-xs font-bold text-[#272727] sm:text-sm">
            <Link to={`/products/${item.id}`} className="hover:underline">{item.name}</Link>
          </h2>
          {item.size && <p className="mt-1 text-[10px] text-[#646464]">Size: {item.size}</p>}
          <p className="mt-1 text-[10px] text-[#848484]">Quantity: {item.quantity}</p>
          {canReview && <button type="button" onClick={openReview} className="mt-2 text-xs font-semibold text-[#00071b] underline underline-offset-2 hover:text-[#475467]">{hasReview ? "Edit review" : "Add a review"}</button>}
        </div>
        <span className="ml-auto text-xs font-bold text-[#00071b]">{formatPrice(item.price * item.quantity)}</span>
      </div>
      {isReviewOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-[#101828]/50 p-4 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) setIsReviewOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby={`review-title-${item.id}`} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-[0_24px_90px_rgba(13,22,41,0.25)] sm:p-8">
            <header className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#858b98]">Order review</p><h2 id={`review-title-${item.id}`} className="mt-1 text-xl font-bold text-[#101828]">{hasReview ? "Update your review" : "Review this product"}</h2><p className="mt-2 text-sm text-[#667085]">{item.name}</p></div>
              <button type="button" onClick={() => setIsReviewOpen(false)} disabled={isSaving || isDeleting} aria-label="Close review form" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#667085] hover:bg-[#f2f4f7] disabled:opacity-50"><svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg></button>
            </header>
            {isLoading ? <p className="py-10 text-center text-sm text-[#667085]">Loading your review…</p> : (
              <form onSubmit={submitReview} className="mt-6 space-y-4">
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-[#344054]">Your rating</legend>
                  <div className="flex gap-1" role="radiogroup" aria-label="Rating from one to five stars">
                    {[1, 2, 3, 4, 5].map((ratingValue) => <button key={ratingValue} type="button" role="radio" aria-checked={review.rating === ratingValue} aria-label={`${ratingValue} ${ratingValue === 1 ? "star" : "stars"}`} onClick={() => setReview((current) => ({ ...current, rating: ratingValue }))} className={`text-3xl leading-none ${ratingValue <= review.rating ? "text-[#d9a526]" : "text-[#d0d5dd]"}`}>★</button>)}
                  </div>
                </fieldset>
                <div><label htmlFor={`review-heading-${item.id}`} className="mb-1.5 block text-sm font-semibold text-[#344054]">Title <span className="font-normal text-[#667085]">(optional)</span></label><input id={`review-heading-${item.id}`} maxLength={120} value={review.title} onChange={(event) => setReview((current) => ({ ...current, title: event.target.value }))} className="h-11 w-full rounded-lg border border-[#d0d5dd] px-3 text-sm outline-none focus:border-[#667085] focus:ring-2 focus:ring-[#101828]/10" /></div>
                <div><label htmlFor={`review-body-${item.id}`} className="mb-1.5 block text-sm font-semibold text-[#344054]">Your review</label><textarea id={`review-body-${item.id}`} required minLength={1} maxLength={3000} rows={4} value={review.body} onChange={(event) => setReview((current) => ({ ...current, body: event.target.value }))} className="w-full rounded-lg border border-[#d0d5dd] px-3 py-2.5 text-sm outline-none focus:border-[#667085] focus:ring-2 focus:ring-[#101828]/10" /></div>
                {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                  {hasReview ? <button type="button" onClick={deleteReview} disabled={isSaving || isDeleting} className="min-h-11 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">{isDeleting ? "Deleting…" : "Delete review"}</button> : <span />}
                  <div className="flex flex-col-reverse gap-3 sm:flex-row"><button type="button" onClick={() => setIsReviewOpen(false)} disabled={isSaving || isDeleting} className="min-h-11 rounded-lg border border-[#d0d5dd] px-4 text-sm font-semibold text-[#344054] hover:bg-[#f9fafb] disabled:opacity-50">Cancel</button><button type="submit" disabled={isSaving || isDeleting || !review.rating} className="min-h-11 rounded-lg bg-[#00071b] px-5 text-sm font-semibold text-white hover:bg-[#17213a] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? "Saving…" : hasReview ? "Update review" : "Submit review"}</button></div>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </li>
  );
}
