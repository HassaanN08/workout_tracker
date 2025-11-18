import { useEffect, useId, useRef, useState } from "react"
import TripleDotSVG from "./svgItems/Triple-Dot";

const KebabMenu = ({
    items = [],
    align = "start"
}) => {
    const [open, setOpen] = useState(false);
    const buttonRef = useRef(null);
    const menuRef = useRef(null);
    const menuId = useId();

    const toggle = () => {
        setOpen((prev) => !prev);
    }

    const close = () => {
        setOpen(false);
        buttonRef.current?.focus();
    }

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                const firstItem = menuRef.current?.querySelector('[role="menuitem"]');
                (firstItem)?.focus
            }, 0);
        }
    }, [open])

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e) => {
            const target = e.target;
            const clickedInsideMenu = menuRef.current?.contains(target);
            const clickedButton = buttonRef.current?.contains(target);
            if (!clickedInsideMenu && !clickedButton) {
                setOpen(false);
            }
        }

        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open])

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if(e.key === "Escape") {
                e.stopPropogation();
                close();
            }
            document.addEventListener("keydown", onKey);
            return () => document.removeEventListener("keydown", onKey);
        }
    }, [open])

    const onMenuKeyDown = (e) => {
        const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
        const index = items.indexOf(document.activeElement);

        if (e.key === "ArrowDown") {
            e.preventDefault();
            const next = items[(index + 1) % items.length] || items[0];
            next?.focus();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            const prev = items[(index - 1 + items.length) % items.length] || items[items.length - 1];
            prev?.focus();
        } else if (e.key === "Home") {
            e.preventDefault();
            items[0]?.focus;
        } else if (e.key === "End") {
            e.preventDefault();
            items[items.length - 1]?.focus();
        }
    }

    return (
        <div className="kebab" style={{position: 'relative', display: 'inline-block'}}>
            <button 
                ref={buttonRef}
                type="button"
                className="kebab-btn"
                aria-haspopup="menu"
                aria-expanded={open ? "true" : "false"}
                aria-controls={menuId}
                onClick={toggle}>
                    <TripleDotSVG />
                </button>

                {open && (
                    <div
                        ref={menuRef}
                        id={menuId}
                        role="menu"
                        className={`menu-panel ${align === "end" ? "align-end" : "align-start"}`}
                        onKeyDown={onMenuKeyDown}
                    >
                        <ul className="custom-exercise-menu">
                          {items.map(item => (
                                <li key={item.id}>
                                    <button
                                        role="menu-item"
                                        tabIndex={0}
                                        onClick={() => {
                                            item.onSelect?.();
                                            close();
                                        }}
                                    >
                                        {item.icon && <span className="menu-icon" aria-hidden="true" style={{display: 'flex', alignItems:'center'}}>{item.icon}</span>}
                                        <p>{item.label}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
        </div>
    )
}

export default KebabMenu