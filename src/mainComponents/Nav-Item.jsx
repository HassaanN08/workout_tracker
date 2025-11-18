import React from 'react'
import { Link } from 'react-router-dom'

const NavItem = (props) => {
    return (
        <Link className="nav-item-wrap" to={props.url}>
            <div className="nav-item">
                <div className="svg-wrap">
                    <props.Icon />
                </div>
                <p>{props.itemName}</p>
            </div>
        </Link>
    )
}

export default NavItem