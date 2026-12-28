CREATE TABLE IF NOT EXISTS stock_reservations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL, quantity DECIMAL(10,2) NOT NULL,
  expires_at DATETIME NOT NULL, released_at DATETIME, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id), INDEX idx_reservation_active(product_id,released_at,expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
