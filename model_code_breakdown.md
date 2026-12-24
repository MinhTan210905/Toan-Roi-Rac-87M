# BÍ KÍP BẢO VỆ ĐỒ ÁN: ĐÁNH BẠI CODE CŨ CỦA TÀI TRÊN GITHUB

Tài liệu này là vũ khí tối thượng của bạn. Mình đã trực tiếp quét file `model.py` gốc trên Github của Tài (nhánh `main`) để chỉ ra cho bạn 3 điểm yếu chí mạng trong code của Tài. Qua đó chứng minh code của bạn (Kiến trúc LLaMA 2024) xịn hơn gấp 10 lần với các ví dụ thực tiễn rành rành trên từng dòng code!

---

## HIỆP 1: `RotaryEmbedding` (Hệ tọa độ xoay) vs. `wpe` (Đóng cọc tĩnh)

### ❌ CÁCH TÀI LÀM (Absolute Position Embedding)
Trong file gốc của Tài trên Github (dòng 58), bạn sẽ thấy đoạn code này:
`wpe  = nn.Embedding(max_len, d_model)`
* **Tài làm gì:** Tài in ra 512 cái tem dán tĩnh. Chữ thứ 1 dán tem số 1. Chữ thứ 2 dán tem số 2.
* **Ví dụ sự ngu ngốc của nó:** AI đọc được 2 chữ đang dán tem số 2 và số 5. Đáng lẽ nó phải biết ngay khoảng cách là 3. NHƯNG KHÔNG! Vì 2 cái tem này là 2 vector độc lập, AI phải dùng hàng triệu phép tính để học thuộc lòng khoảng cách giữa ghế số 2 và ghế số 5.
* Lỡ người dùng chat câu dài 600 chữ, đến chữ 513 AI hết tem để dán $\rightarrow$ Máy văng lỗi (Out of bounds) ngay lập tức!

### ✅ CÁCH BẠN LÀM (Rotary Position Embedding - Dòng 13 đến 45)
Bạn vứt bỏ đống tem dán `wpe` đó đi, thay bằng Toán học Lượng Giác.

```python
        inv_freq = 1.0 / (base ** (torch.arange(0, dim, 2).float() / dim))
```
* **Tại sao viết vậy:** Dòng này để đẻ ra vô số "Bánh răng đồng hồ". Bánh răng số 1 quay nhanh như kim giây. Bánh răng cuối quay chậm như kim giờ.

```python
    def _rotate_half(self, x):
        half = x.shape[-1] // 2
        x1, x2 = x[..., :half], x[..., half:]
        return torch.cat([-x2, x1], dim=-1)
```
* **Tại sao viết vậy:** Đây là mẹo siêu tốc để xoay 1 vector đi 90 độ trong không gian số phức mà không cần dùng ma trận tốn RAM. Cụ thể: Chặt đôi vector ra. Nửa đuôi (`x2`) lôi lên đầu và gắn dấu trừ (thành `-x2`).
* **Ví dụ độ xịn:** 
  * Chữ vị trí 2 bị xoay 20 độ. Chữ vị trí 5 bị xoay 50 độ $\rightarrow$ Chênh lệch là **30 độ**.
  * Chữ vị trí 500 bị xoay 5000 độ. Chữ vị trí 503 bị xoay 5030 độ $\rightarrow$ Chênh lệch VẪN LÀ **30 độ**.
  * **Tác dụng:** Con AI của bạn tự động cảm nhận được khoảng cách bằng phép trừ toán học tự nhiên. Dù câu có dài 1 triệu chữ thì nó cứ tính góc xoay tiếp thôi, KHÔNG BAO GIỜ bị văng lỗi hết tem dán như code của Tài!

---

## HIỆP 2: `SwiGLU` (Ông bảo vệ có não) vs. Khối `GELU` (Máy chém vô tri)

### ❌ CÁCH TÀI LÀM (MLP + GELU)
Trong code của Tài (dòng 42), khối xử lý mạng nơ-ron nhìn như thế này:
```python
        self.mlp  = nn.Sequential(
            nn.Linear(d_model, 4 * d_model),
            nn.GELU(),
            nn.Linear(4 * d_model, d_model),
            ...
        )
```
* **Tài làm gì:** Hàm `GELU` là một ông bảo vệ bị động. Kích thước dữ liệu bị phình to phung phí gấp `4` lần (`4 * d_model`). Dữ liệu chỉ chạy tuột qua 1 đường duy nhất, không hề có cơ chế chấm điểm chéo. 

### ✅ CÁCH BẠN LÀM (SwiGLU - Dòng 59 đến 77)

```python
        hidden_dim = int(d_model * 8 / 3)
```
* **Tại sao viết vậy:** Code của Tài bắt mạng nơ-ron phải phình to gấp 4 lần. Bạn chỉ nhân `8/3` (Tức 2.66 lần).
* **Ví dụ độ xịn:** Vì khối SwiGLU xài tới 3 lớp cửa (`w1, w2, w3`) thay vì 2 cửa như của Tài. Nếu bạn cũng xài số 4 như Tài thì máy tính sẽ nổ tung vì hết RAM. Bạn hạ xuống `8/3` thì khối lượng phép tính vừa khít bằng đúng code của Tài. Trí tuệ tăng lên mà RAM ăn không đổi!

```python
    def forward(self, x):
        gate   = F.silu(self.w1(x))
        value  = self.w3(x)
        return self.dropout(self.w2(gate * value))
```
* **Tại sao viết vậy:** Dữ liệu vào bị chẻ làm 2 đường.
  * `w3` chỉ chở dữ liệu thô (Value).
  * `w1` kết hợp với hàm `SiLU` tạo thành một CỔNG KIỂM DUYỆT (Gate).
  * Phép nhân chéo thần thánh `gate * value`: Sau mỗi vòng Train, cửa `gate` tự động học được cách nhận diện chữ tào lao để xuất ra số `0.0`, và chữ xịn xuất ra `0.99`. Khi nhân với `value`, rác lập tức biến mất!

---

## HIỆP 3: Thuật toán nôn chữ `generate` (Top-P Nucleus Sampling)

### ❌ CÁCH TÀI LÀM (Thiếu hụt Top-P)
Trong hàm `generate` của Tài (dòng 86), Tài chỉ có:
`def generate(..., top_k=None, repetition_penalty=1.2)`
* **Tài làm gì:** Tài chỉ sử dụng bộ lọc `Top-K`.
* **Ví dụ sự ngu ngốc của nó:** Giả sử lấy `Top-K = 50`. Nhưng thực tế trong 50 chữ đó, chỉ có 3 chữ đầu tiên là chiếm 99% điểm số, 47 chữ còn lại toàn là rác lẹt đẹt 0.001%. Lệnh bốc thăm ngẫu nhiên đôi khi vẫn xui xẻo bốc trúng 1 trong 47 chữ rác đó, khiến AI nói lảm nhảm.

### ✅ CÁCH BẠN LÀM (Bổ sung Top-P - Dòng 266 đến 310)

```python
        if top_p is not None:
            sorted_logits, sorted_indices = torch.sort(logits, descending=True)
            cumulative_probs = torch.cumsum(F.softmax(sorted_logits, dim=-1), dim=-1)
```
* **Tại sao viết vậy:** Bạn đưa thêm Giám khảo `Top-P` vào để khắc phục triệt để lỗ hổng của Tài. 
* **Ví dụ độ xịn:** 
  * Cầm 50 chữ của ông `Top-K`, biến tụi nó thành Phần trăm. Cộng dồn từ trên xuống. Ví dụ: Chữ "Đồ" (80%), "Giản" (8%), "Vị" (3%). Cộng lại bằng 91% vượt ngưỡng `Top_P = 0.9` (90%).
  * Máy tính tự động vứt luôn 47 chữ lẹt đẹt kia đi. Chỉ bốc thăm trong 3 chữ đầu bảng.
  * $\rightarrow$ Đảm bảo câu văn sinh ra luôn đạt độ chính xác cao nhất tuyệt đối, nhưng vẫn giữ được sự linh hoạt (không bị lặp lại như cái máy).
