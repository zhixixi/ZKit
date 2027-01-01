#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn generate_ids(count: usize) -> Result<String, String> {
    if !(1..=1000).contains(&count) {
        return Err("数量必须为 1 到 1000".into());
    }
    Ok((0..count)
        .map(|_| uuid::Uuid::new_v4().to_string())
        .collect::<Vec<_>>()
        .join("\n"))
}

#[tauri::command]
async fn save_result(extension: String, content: String, image: bool) -> Result<bool, String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    if extension.len() > 8 || !extension.chars().all(|c| c.is_ascii_alphanumeric()) {
        return Err("文件类型无效".into());
    }
    let bytes = if image {
        STANDARD.decode(content).map_err(|e| e.to_string())?
    } else {
        content.into_bytes()
    };
    let file = rfd::AsyncFileDialog::new()
        .set_file_name(format!("ZKit.{}", extension))
        .save_file()
        .await;
    if let Some(file) = file {
        file.write(&bytes).await.map_err(|e| e.to_string())?;
        return Ok(true);
    }
    Ok(false)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![generate_ids, save_result])
        .run(tauri::generate_context!())
        .expect("ZKit failed to start");
}
