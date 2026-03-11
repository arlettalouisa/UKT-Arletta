function ProductCard({ title, author, price }) {
    return (
        <div className="card">
            <h3 className="card-title">{title}</h3>
            <p className="card-author">Penulis: {author}</p>
            <p className="card-price"> Rp {price}</p>
        </div>
    )
}

export default ProductCard;