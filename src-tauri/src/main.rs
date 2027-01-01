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
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            generate_ids,
            save_result,
            pick_screen_color
        ])
        .run(tauri::generate_context!())
        .expect("ZKit failed to start");
}

#[cfg(target_os = "macos")]
#[tauri::command]
async fn pick_screen_color(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use objc2_app_kit::{NSColor, NSColorSampler, NSColorSpace};
    use std::cell::RefCell;
    let (tx, rx) = tokio::sync::oneshot::channel();
    app.run_on_main_thread(move || {
        let reply = RefCell::new(Some(tx));
        let sampler = NSColorSampler::new();
        let callback = block2::RcBlock::new(move |ptr: *mut NSColor| {
            // AppKit provides a borrowed color valid during the callback, or nil on cancellation.
            let color = unsafe { ptr.as_ref() }
                .and_then(|c| c.colorUsingColorSpace(&NSColorSpace::sRGBColorSpace()))
                .map(|c| {
                    let channel = |v: f64| (v.clamp(0., 1.) * 255.).round() as u8;
                    format!(
                        "#{:02X}{:02X}{:02X}",
                        channel(c.redComponent()),
                        channel(c.greenComponent()),
                        channel(c.blueComponent())
                    )
                });
            if let Some(sender) = reply.take() {
                let _ = sender.send(color);
            }
        });
        // Run on the AppKit thread with the required nullable NSColor callback.
        unsafe { sampler.showSamplerWithSelectionHandler(&callback) };
    })
    .map_err(|e| e.to_string())?;
    rx.await.map_err(|e| e.to_string())
}

#[cfg(not(target_os = "macos"))]
#[tauri::command]
fn pick_screen_color() -> Option<String> {
    None
}
