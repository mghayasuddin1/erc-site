# erc.com.pk

Static website for ERC (E-Resource Center Private Limited), Karachi.

- `site/` is the website exactly as served at https://www.erc.com.pk
- `.cpanel.yml` copies `site/` into `/home/wwwvalee/erc.com.pk` when cPanel deploys (Git Version Control > Manage > Pull or Deploy)
- Leads from forms and the Mariam chat go to `site/api/lead.php`, which emails contact@erc.com.pk and keeps a CSV in `/home/wwwvalee/erc-leads/`
