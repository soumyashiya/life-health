import { useRef } from "react";
import clsx from "clsx";
import { projects } from "../data/site";
import { useCart } from "../hooks/useCart";
import { useRouter } from "../hooks/useRouter";
import { useOverlay } from "../hooks/useOverlay";
import { useToast } from "../hooks/useToast";

const formatUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

export function CartDrawer() {
  const { items, isOpen, close, setQty, remove, addItem, subtotal } = useCart();
  const { navigate } = useRouter();
  const toast = useToast();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  /* Scroll lock, Escape, focus trap and focus return — the drawer used to
     handle Escape only, so the page scrolled under it and Tab walked out
     into the page behind. */
  useOverlay(isOpen, close, panelRef, { initialFocus: closeRef });

  const removeLine = (id: string, qty: number, title: string) => {
    remove(id);
    toast({ message: `${title} removed`, action: { label: "Undo", onClick: () => addItem(id, qty) } });
  };

  const lines = items
    .map((line) => {
      const product = projects.find((p) => p.id === line.id);
      if (!product) return null;
      return { line, product };
    })
    .filter((x): x is { line: typeof items[number]; product: typeof projects[number] } => x !== null);

  const goToCart = () => {
    close();
    navigate({ name: "cart" });
  };

  const goToCheckout = () => {
    close();
    navigate({ name: "checkout" });
  };

  return (
    <div
      className={clsx("cart", isOpen && "is-open")}
      aria-hidden={!isOpen}
      inert={!isOpen}
      data-lenis-prevent
    >
      <button
        type="button"
        className="cart__overlay"
        onClick={close}
        aria-label="Close cart"
        tabIndex={isOpen ? 0 : -1}
      />
      <aside
        ref={panelRef}
        className="cart__panel"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <header className="cart__header">
          <div>
            <span className="mono cart__eyebrow">Your cart</span>
            <h2 className="cart__title">
              {lines.length} {lines.length === 1 ? "item" : "items"}
            </h2>
          </div>
          <button
            type="button"
            ref={closeRef}
            className="cart__close"
            onClick={close}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="cart__empty">
            <div className="cart__empty-mark" aria-hidden>
              ◌
            </div>
            <p>Your cart is empty.</p>
            <button
              type="button"
              className="cart__empty-cta"
              onClick={() => {
                close();
                navigate({ name: "home" });
                window.setTimeout(() => {
                  const el = document.querySelector("#work");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }, 80);
              }}
            >
              Browse catalogue
            </button>
          </div>
        ) : (
          <>
            <ul className="cart__items">
              {lines.map(({ line, product }) => (
                <li key={product.id} className="cart__item">
                  <a
                    href={`#/product/${product.id}`}
                    className="cart__thumb"
                    onClick={close}
                  >
                    <img src={product.image} alt={product.title} />
                  </a>
                  <div className="cart__item-body">
                    <a
                      href={`#/product/${product.id}`}
                      className="cart__item-name"
                      onClick={close}
                    >
                      {product.title}
                    </a>
                    <span className="mono cart__item-sector">
                      {product.sector}
                    </span>
                    <div className="cart__item-row">
                      <div
                        className="cart__qty"
                        role="group"
                        aria-label={`Quantity for ${product.title}`}
                      >
                        <button
                          type="button"
                          onClick={() => setQty(product.id, line.qty - 1)}
                          aria-label="Decrease"
                        >
                          −
                        </button>
                        <span>{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(product.id, line.qty + 1)}
                          aria-label="Increase"
                        >
                          +
                        </button>
                      </div>
                      <span className="cart__item-price">
                        {formatUsd(product.price * line.qty)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cart__remove"
                    onClick={() => removeLine(product.id, line.qty, product.title)}
                    aria-label={`Remove ${product.title}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <footer className="cart__footer">
              <div className="cart__totals">
                <span>Subtotal</span>
                <span className="cart__total-value">
                  {formatUsd(subtotal)}
                </span>
              </div>
              <p className="cart__note mono">
                Taxes and any handling fees are calculated at checkout
              </p>
              <button
                type="button"
                className="cart__checkout"
                onClick={goToCheckout}
              >
                Proceed to checkout
              </button>
              <button
                type="button"
                className="cart__view"
                onClick={goToCart}
              >
                View cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
